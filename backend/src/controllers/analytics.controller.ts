import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../utils/db';


export async function getDashboardSummary(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { period = '30' } = req.query; // days

  try {
    const periodDays = parseInt(period as string);
    
    // Get income/expense summary for the period
    const summaryResult = await pool.query(`
      SELECT 
        c.name as category_type,
        SUM(t.amount) as total_amount,
        COUNT(t.id) as transaction_count,
        AVG(t.amount) as average_amount
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 
        AND t.transaction_date >= CURRENT_DATE - INTERVAL '${periodDays} days'
      GROUP BY c.name
    `, [userId]);

    // Get monthly trends for the last 12 months
    const trendsResult = await pool.query(`
      SELECT 
        DATE_TRUNC('month', t.transaction_date) as month,
        c.name as category_type,
        SUM(t.amount) as total_amount,
        COUNT(t.id) as transaction_count
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 
        AND t.transaction_date >= CURRENT_DATE - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', t.transaction_date), c.name
      ORDER BY month DESC
    `, [userId]);

    // Get recent transactions
    const recentTransactionsResult = await pool.query(`
      SELECT 
        t.*,
        c.name as category_name,
        s.name as subcategory_name,
        s.color as subcategory_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.user_id = $1
      ORDER BY t.transaction_date DESC, t.created_at DESC
      LIMIT 10
    `, [userId]);

    res.json({
      success: true,
      data: {
        summary: summaryResult.rows,
        monthly_trends: trendsResult.rows,
        recent_transactions: recentTransactionsResult.rows,
      },
    });
  } catch (error: any) {
    console.error('Get dashboard summary error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch dashboard summary' 
    });
  }
}

export async function getExpensesByCategory(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { start_date, end_date } = req.query;

  try {
    let dateFilter = '';
    const params: any[] = [userId];
    
    if (start_date && end_date) {
      dateFilter = ' AND t.transaction_date BETWEEN $2 AND $3';
      params.push(start_date, end_date);
    } else if (start_date) {
      dateFilter = ' AND t.transaction_date >= $2';
      params.push(start_date);
    } else if (end_date) {
      dateFilter = ' AND t.transaction_date <= $2';
      params.push(end_date);
    }

    const result = await pool.query(`
      SELECT 
        s.id,
        s.name as subcategory_name,
        s.color,
        c.name as category_name,
        SUM(t.amount) as total_amount,
        COUNT(t.id) as transaction_count,
        AVG(t.amount) as average_amount
      FROM transactions t
      JOIN categories c ON t.category_id = c.id AND c.name = 'expense'
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.user_id = $1 ${dateFilter}
      GROUP BY s.id, s.name, s.color, c.name
      ORDER BY total_amount DESC
    `, params);

    res.json({
      success: true,
      data: { expenses_by_category: result.rows },
    });
  } catch (error: any) {
    console.error('Get expenses by category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch expenses by category' 
    });
  }
}

export async function getIncomeByCategory(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { start_date, end_date } = req.query;

  try {
    let dateFilter = '';
    const params: any[] = [userId];
    
    if (start_date && end_date) {
      dateFilter = ' AND t.transaction_date BETWEEN $2 AND $3';
      params.push(start_date, end_date);
    } else if (start_date) {
      dateFilter = ' AND t.transaction_date >= $2';
      params.push(start_date);
    } else if (end_date) {
      dateFilter = ' AND t.transaction_date <= $2';
      params.push(end_date);
    }

    const result = await pool.query(`
      SELECT 
        s.id,
        s.name as subcategory_name,
        s.color,
        c.name as category_name,
        SUM(t.amount) as total_amount,
        COUNT(t.id) as transaction_count,
        AVG(t.amount) as average_amount
      FROM transactions t
      JOIN categories c ON t.category_id = c.id AND c.name = 'income'
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.user_id = $1 ${dateFilter}
      GROUP BY s.id, s.name, s.color, c.name
      ORDER BY total_amount DESC
    `, params);

    res.json({
      success: true,
      data: { income_by_category: result.rows },
    });
  } catch (error: any) {
    console.error('Get income by category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch income by category' 
    });
  }
}

export async function getSpendingTrends(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { period = 'month', limit = '12' } = req.query;

  try {
    let dateGrouping = '';
    switch (period) {
      case 'day':
        dateGrouping = 'DATE_TRUNC(\'day\', t.transaction_date)';
        break;
      case 'week':
        dateGrouping = 'DATE_TRUNC(\'week\', t.transaction_date)';
        break;
      case 'month':
      default:
        dateGrouping = 'DATE_TRUNC(\'month\', t.transaction_date)';
        break;
    }

    const result = await pool.query(`
      SELECT 
        ${dateGrouping} as period,
        c.name as category_type,
        SUM(t.amount) as total_amount,
        COUNT(t.id) as transaction_count
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1
      GROUP BY ${dateGrouping}, c.name
      ORDER BY period DESC
      LIMIT ${parseInt(limit as string)}
    `, [userId]);

    res.json({
      success: true,
      data: { spending_trends: result.rows },
    });
  } catch (error: any) {
    console.error('Get spending trends error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch spending trends' 
    });
  }
}

export async function getComprehensiveAnalytics(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  try {
    // Overall summary
    const summaryResult = await pool.query(`
      SELECT 
        c.name as type,
        SUM(t.amount) as total,
        COUNT(t.id) as count,
        AVG(t.amount) as average
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1
      GROUP BY c.name
    `, [userId]);

    // Top spending categories (expenses only)
    const topExpensesResult = await pool.query(`
      SELECT 
        s.name as subcategory,
        s.color,
        SUM(t.amount) as total,
        COUNT(t.id) as count
      FROM transactions t
      JOIN categories c ON t.category_id = c.id AND c.name = 'expense'
      JOIN subcategories s ON t.subcategory_id = s.id
      WHERE t.user_id = $1
      GROUP BY s.id, s.name, s.color
      ORDER BY total DESC
      LIMIT 5
    `, [userId]);

    // Monthly comparison (current vs previous month)
    const monthlyComparisonResult = await pool.query(`
      SELECT 
        c.name as type,
        DATE_TRUNC('month', t.transaction_date) as month,
        SUM(t.amount) as total
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 
        AND t.transaction_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
      GROUP BY c.name, DATE_TRUNC('month', t.transaction_date)
      ORDER BY month DESC
    `, [userId]);

    res.json({
      success: true,
      data: {
        overall_summary: summaryResult.rows,
        top_expenses: topExpensesResult.rows,
        monthly_comparison: monthlyComparisonResult.rows,
      },
    });
  } catch (error: any) {
    console.error('Get comprehensive analytics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch comprehensive analytics' 
    });
  }
}
