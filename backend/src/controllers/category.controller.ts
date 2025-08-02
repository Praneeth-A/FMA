import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../utils/db';

export async function getCategories(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    
    res.json({
      success: true,
      data: { categories: result.rows },
    });
  } catch (error: any) {
    console.error('Get categories error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch categories' 
    });
  }
}

export async function getSubcategories(req: AuthRequest, res: Response) {
  try {
    const { category_id } = req.query;
    
    let query = `
      SELECT s.*, c.name as category_name 
      FROM subcategories s 
      JOIN categories c ON s.category_id = c.id
    `;
    const params: any[] = [];
    
    if (category_id) {
      query += ' WHERE s.category_id = $1';
      params.push(category_id);
    }
    
    query += ' ORDER BY c.name, s.name';
    
    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: { subcategories: result.rows },
    });
  } catch (error: any) {
    console.error('Get subcategories error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch subcategories' 
    });
  }
}

export async function getCategoriesWithSubcategories(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(`
      SELECT 
        c.id as category_id,
        c.name as category_name,
        s.id as subcategory_id,
        s.name as subcategory_name,
        s.color as subcategory_color
      FROM categories c
      LEFT JOIN subcategories s ON c.id = s.category_id
      ORDER BY c.name, s.name
    `);

    const categoriesMap = new Map();
    
    result.rows.forEach(row => {
      const categoryId = row.category_id;
      
      if (!categoriesMap.has(categoryId)) {
        categoriesMap.set(categoryId, {
          id: categoryId,
          name: row.category_name,
          subcategories: [],
        });
      }
      
      if (row.subcategory_id) {
        categoriesMap.get(categoryId).subcategories.push({
          id: row.subcategory_id,
          name: row.subcategory_name,
          color: row.subcategory_color,
        });
      }
    });

    const categories = Array.from(categoriesMap.values());
    
    res.json({
      success: true,
      data: { categories },
    });
  } catch (error: any) {
    console.error('Get categories with subcategories error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch categories and subcategories' 
    });
  }
}
