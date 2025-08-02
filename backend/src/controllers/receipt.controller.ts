import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../utils/db';
import { extractTextFromImage } from '../services/ocr.service';
import { buildLLMPromptFromOCRText } from '../utils/promptBuilder';
import { callGeminiAPI } from '../services/gemini.service';
import fs from 'fs';
import path from 'path';

export async function uploadReceipt(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No receipt file uploaded'
    });
  }

  const filePath = req.file.path;
  const imageUrl = `/uploads/receipts/${req.file.filename}`;

  try {
    const ocrResult = await extractTextFromImage(filePath);

    if (!ocrResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to process receipt image',
        error: ocrResult.error,
      });
    }

    // Build and send prompt to LLM
    const prompt = buildLLMPromptFromOCRText(ocrResult.text);
    const llmResult = await callGeminiAPI(prompt);

    if (llmResult.error) {
      return res.status(400).json({
        success: false,
        message: 'AI could not classify the receipt',
        llm_error: llmResult.error,
      });
    }

    const {
      category_id,
      subcategory_id,
      amount,
      description,
      transaction_date
    } = llmResult;

    // Insert transaction
    const transactionResult = await pool.query(`
      INSERT INTO transactions (user_id, category_id, subcategory_id, amount, description, transaction_date, receipt_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `, [
      userId,
      category_id,
      subcategory_id,
      amount,
      description,
      transaction_date,
      imageUrl
    ]);

    const transactionId = transactionResult.rows[0].id;

    // Insert receipt
    await pool.query(`
      INSERT INTO receipts (transaction_id, original_filename, ocr_text)
      VALUES ($1, $2, $3)
    `, [
      transactionId,
      req.file.originalname,
      ocrResult.text
    ]);

    res.status(201).json({
      success: true,
      message: 'Receipt uploaded and classified successfully',
      data: {
        transaction_id: transactionId,
        llm_data: llmResult
      }
    });

  } catch (error) {
    console.error('Receipt upload error:', error);

    if (req.file) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Failed to delete uploaded file:', err);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to process receipt'
    });
  }
}

export async function getReceiptDetails(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { transactionId } = req.params;

  try {
    const result = await pool.query(`
      SELECT 
        r.*,
        t.user_id
      FROM receipts r
      JOIN transactions t ON r.transaction_id = t.id
      WHERE r.transaction_id = $1 AND t.user_id = $2
    `, [transactionId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Receipt not found for this transaction' 
      });
    }

    res.json({
      success: true,
      data: { receipt: result.rows[0] },
    });
  } catch (error: any) {
    console.error('Get receipt details error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch receipt details' 
    });
  }
}

export async function getReceiptAnalytics(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_receipts,
        AVG(t.amount) as average_amount,
        SUM(t.amount) as total_amount,
        DATE_TRUNC('month', t.transaction_date) as month,
        COUNT(*) as monthly_count
      FROM receipts r
      JOIN transactions t ON r.transaction_id = t.id
      WHERE t.user_id = $1
      GROUP BY DATE_TRUNC('month', t.transaction_date)
      ORDER BY month DESC
      LIMIT 12
    `, [userId]);

    const summaryResult = await pool.query(`
      SELECT 
        COUNT(*) as total_receipts,
        AVG(t.amount) as average_amount,
        SUM(t.amount) as total_amount
      FROM receipts r
      JOIN transactions t ON r.transaction_id = t.id
      WHERE t.user_id = $1
    `, [userId]);

    res.json({
      success: true,
      data: {
        summary: summaryResult.rows[0],
        monthly_data: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get receipt analytics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch receipt analytics' 
    });
  }
}
