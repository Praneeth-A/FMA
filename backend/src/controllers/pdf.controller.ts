import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../utils/db';
import fs from 'fs';
import { processPDFAndExtractTransactions } from '../services/pdf.service';

export async function uploadPDFStatement(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ success: false, message: 'No PDF uploaded' });
  }

  try {
    const result = await processPDFAndExtractTransactions(file.path, String(userId));

    return res.json({
      success: true,
      message: 'PDF processed successfully',
      data: result,
    });
  } catch (error: any) {
    console.error('PDF extraction error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to process PDF',
    });
  }
}

export async function getPDFTransactions(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { statementId } = req.query;

  try {
    let query = `
      SELECT 
        pt.*,
        c.name as category_name,
        s.name as subcategory_name,
        s.color as subcategory_color,
        pdf.original_filename
      FROM pdf_transactions pt
      JOIN categories c ON pt.category_id = c.id
      JOIN subcategories s ON pt.subcategory_id = s.id
      JOIN imported_statement_pdfs pdf ON pt.statement_pdf_id = pdf.id
      WHERE pt.user_id = $1
    `;
    
    const params: any[] = [userId];
    
    if (statementId) {
      query += ' AND pt.statement_pdf_id = $2';
      params.push(statementId);
    }
    
    query += ' ORDER BY pt.transaction_date DESC';

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: { pdf_transactions: result.rows },
    });
  } catch (error: any) {
    console.error('Get PDF transactions error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch PDF transactions' 
    });
  }
}

export async function moveToMainTransactions(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { pdf_transaction_ids } = req.body;

  if (!Array.isArray(pdf_transaction_ids) || pdf_transaction_ids.length === 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'PDF transaction IDs array is required' 
    });
  }

  try {
    const movedTransactions = [];
    
    for (const pdfTransactionId of pdf_transaction_ids) {
      // Get PDF transaction details
      const pdfTransactionResult = await pool.query(`
        SELECT * FROM pdf_transactions 
        WHERE id = $1 AND user_id = $2
      `, [pdfTransactionId, userId]);

      if (pdfTransactionResult.rows.length === 0) {
        continue; // Skip if not found or doesn't belong to user
      }

      const pdfTransaction = pdfTransactionResult.rows[0];

      // Insert into main transactions table
      const newTransactionResult = await pool.query(`
        INSERT INTO transactions (user_id, category_id, subcategory_id, amount, description, transaction_date)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [
        pdfTransaction.user_id,
        pdfTransaction.category_id,
        pdfTransaction.subcategory_id,
        pdfTransaction.amount,
        `${pdfTransaction.description} (Imported from PDF)`,
        pdfTransaction.transaction_date
      ]);

      // Delete from PDF transactions
      await pool.query('DELETE FROM pdf_transactions WHERE id = $1', [pdfTransactionId]);

      movedTransactions.push(newTransactionResult.rows[0]);
    }

    res.json({
      success: true,
      message: `${movedTransactions.length} transactions moved to main transactions`,
      data: { moved_transactions: movedTransactions },
    });
  } catch (error: any) {
    console.error('Move to main transactions error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to move transactions' 
    });
  }
}

export async function getPDFAnalytics(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  try {
    const summaryResult = await pool.query(`
      SELECT 
        COUNT(DISTINCT pdf.id) as total_pdfs,
        COUNT(pt.id) as total_transactions,
        AVG(pt.amount) as average_amount,
        SUM(pt.amount) as total_amount
      FROM imported_statement_pdfs pdf
      LEFT JOIN pdf_transactions pt ON pdf.id = pt.statement_pdf_id
      WHERE pdf.user_id = $1
    `, [userId]);

    const monthlyResult = await pool.query(`
      SELECT 
        DATE_TRUNC('month', pt.transaction_date) as month,
        COUNT(*) as transaction_count,
        SUM(pt.amount) as total_amount
      FROM pdf_transactions pt
      WHERE pt.user_id = $1
      GROUP BY DATE_TRUNC('month', pt.transaction_date)
      ORDER BY month DESC
      LIMIT 12
    `, [userId]);

    const pdfListResult = await pool.query(`
      SELECT 
        pdf.*,
        COUNT(pt.id) as transaction_count,
        SUM(pt.amount) as total_amount
      FROM imported_statement_pdfs pdf
      LEFT JOIN pdf_transactions pt ON pdf.id = pt.statement_pdf_id
      WHERE pdf.user_id = $1
      GROUP BY pdf.id
      ORDER BY pdf.imported_at DESC
    `, [userId]);

    res.json({
      success: true,
      data: {
        summary: summaryResult.rows[0],
        monthly_data: monthlyResult.rows,
        pdf_statements: pdfListResult.rows,
      },
    });
  } catch (error: any) {
    console.error('Get PDF analytics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch PDF analytics' 
    });
  }
}
