import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../utils/db';
import { getPaginationParams, buildPaginationResponse } from '../utils/pagination';
import { PaginationQuery } from '../models/pagination.model';


export async function createTransaction(req: AuthRequest, res: Response) {
  const { category_id, subcategory_id, amount, description, transaction_date, receipt_url } = req.body;
  const userId = req.userId!;

  if (!category_id || !subcategory_id || !amount || !transaction_date) {
    return res.status(400).json({ 
      success: false, 
      message: 'Category, subcategory, amount, and transaction date are required' 
    });
  }

  try {
    // Verify subcategory belongs to category
    const subcategoryCheck = await pool.query(
      'SELECT id FROM subcategories WHERE id = $1 AND category_id = $2',
      [subcategory_id, category_id]
    );

    if (subcategoryCheck.rows.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid subcategory for the selected category' 
      });
    }

    const result = await pool.query(`
      INSERT INTO transactions (user_id, category_id, subcategory_id, amount, description, transaction_date, receipt_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [userId, category_id, subcategory_id, amount, description, transaction_date, receipt_url]);

    // Get transaction with category and subcategory details
    const transactionWithDetails = await pool.query(`
      SELECT 
        t.*,
        c.name as category_name,
        s.name as subcategory_name,
        s.color as subcategory_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.id = $1
    `, [result.rows[0].id]);

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: { transaction: transactionWithDetails.rows[0] },
    });
  } catch (error: any) {
    console.error('Create transaction error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create transaction' 
    });
  }
}

export async function getTransactions(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const query = req.query as PaginationQuery;
  
  try {
    const { page, limit, offset } = getPaginationParams(query);
    
    // Build WHERE conditions
    let whereConditions = ['t.user_id = $1'];
    const queryParams: any[] = [userId];
    let paramIndex = 2;

    if (query.from_date) {
      whereConditions.push(`t.transaction_date >= $${paramIndex}`);
      queryParams.push(query.from_date);
      paramIndex++;
    }

    if (query.to_date) {
      whereConditions.push(`t.transaction_date <= $${paramIndex}`);
      queryParams.push(query.to_date);
      paramIndex++;
    }

    if (query.category_id) {
      whereConditions.push(`t.category_id = $${paramIndex}`);
      queryParams.push(query.category_id);
      paramIndex++;
    }

    if (query.subcategory_id) {
      whereConditions.push(`t.subcategory_id = $${paramIndex}`);
      queryParams.push(query.subcategory_id);
      paramIndex++;
    }

    const whereClause = whereConditions.join(' AND ');

    // Get total count
    const countResult = await pool.query(`
      SELECT COUNT(*) as total
      FROM transactions t
      WHERE ${whereClause}
    `, queryParams);

    const totalItems = parseInt(countResult.rows[0].total);

    // Get paginated data
    const dataResult = await pool.query(`
      SELECT 
        t.*,
        c.name as category_name,
        s.name as subcategory_name,
        s.color as subcategory_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE ${whereClause}
      ORDER BY t.transaction_date DESC, t.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...queryParams, limit, offset]);

    const response = buildPaginationResponse(dataResult.rows, totalItems, page, limit);

    res.json({
      success: true,
      data: response,
    });
  } catch (error: any) {
    console.error('Get transactions error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch transactions' 
    });
  }
}

export async function getTransaction(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { id } = req.params;

  try {
    const result = await pool.query(`
      SELECT 
        t.*,
        c.name as category_name,
        s.name as subcategory_name,
        s.color as subcategory_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.id = $1 AND t.user_id = $2
    `, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Transaction not found' 
      });
    }

    res.json({
      success: true,
      data: { transaction: result.rows[0] },
    });
  } catch (error: any) {
    console.error('Get transaction error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch transaction' 
    });
  }
}
export async function updateTransaction(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { id } = req.params;
  const {
    category_id,
    subcategory_id,
    amount,
    description,
    transaction_date,
    receipt_url
  } = req.body;

  try {
    // Check if transaction exists and belongs to user
    const existingTransaction = await pool.query(
      'SELECT id FROM transactions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existingTransaction.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    // Ensure both category_id and subcategory_id are provided together (or not at all)
    const onlyCategory = category_id && !subcategory_id;
    const onlySubcategory = subcategory_id && !category_id;

    if (onlyCategory || onlySubcategory) {
      return res.status(400).json({
        success: false,
        message: 'Both category_id and subcategory_id must be provided together.',
      });
    }

    // Verify subcategory belongs to category
    if (category_id && subcategory_id) {
      const subcategoryCheck = await pool.query(
        'SELECT id FROM subcategories WHERE id = $1 AND category_id = $2',
        [subcategory_id, category_id]
      );

      if (subcategoryCheck.rows.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid subcategory for the selected category',
        });
      }
    }

    // Proceed with update
    const result = await pool.query(
      `
      UPDATE transactions
      SET 
        category_id = COALESCE($1, category_id),
        subcategory_id = COALESCE($2, subcategory_id),
        amount = COALESCE($3, amount),
        description = COALESCE($4, description),
        transaction_date = COALESCE($5, transaction_date),
        receipt_url = COALESCE($6, receipt_url)
      WHERE id = $7 AND user_id = $8
      RETURNING *
      `,
      [
        category_id,
        subcategory_id,
        amount,
        description,
        transaction_date,
        receipt_url,
        id,
        userId,
      ]
    );

    // Return updated transaction with details
    const transactionWithDetails = await pool.query(
      `
      SELECT 
        t.*,
        c.name AS category_name,
        s.name AS subcategory_name,
        s.color AS subcategory_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.id = $1
      `,
      [id]
    );

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: { transaction: transactionWithDetails.rows[0] },
    });
  } catch (error: any) {
    console.error('Update transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update transaction',
    });
  }
}

export async function deleteTransaction(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Transaction not found' 
      });
    }

    res.json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete transaction' 
    });
  }
}
