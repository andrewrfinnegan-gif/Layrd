import express, { Request, Response } from 'express';
import { query } from '../config/database';

const router = express.Router();

// Get all brands
router.get('/', async (req: Request, res: Response, next) => {
  try {
    const category = req.query.category as string;

    let queryText = 'SELECT * FROM brands ORDER BY name';
    const params: any[] = [];

    if (category) {
      queryText = 'SELECT * FROM brands WHERE category = $1 ORDER BY name';
      params.push(category);
    }

    const result = await query(queryText, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Get brand products
router.get('/:brandId/products', async (req: Request, res: Response, next) => {
  try {
    const { brandId } = req.params;
    const category = req.query.category as string;

    let queryText = `
      SELECT bp.*, b.name as brand_name, b.logo_url as brand_logo
      FROM brand_products bp
      JOIN brands b ON bp.brand_id = b.id
      WHERE bp.brand_id = $1
      ORDER BY bp.name
    `;
    const params: any[] = [brandId];

    if (category) {
      queryText = `
        SELECT bp.*, b.name as brand_name, b.logo_url as brand_logo
        FROM brand_products bp
        JOIN brands b ON bp.brand_id = b.id
        WHERE bp.brand_id = $1 AND bp.category = $2
        ORDER BY bp.name
      `;
      params.push(category);
    }

    const result = await query(queryText, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Search products
router.get('/products/search', async (req: Request, res: Response, next) => {
  try {
    const searchTerm = req.query.q as string;
    const category = req.query.category as string;

    if (!searchTerm) {
      return res.json({
        success: true,
        data: []
      });
    }

    let queryText = `
      SELECT bp.*, b.name as brand_name, b.logo_url as brand_logo
      FROM brand_products bp
      JOIN brands b ON bp.brand_id = b.id
      WHERE bp.name ILIKE $1 OR b.name ILIKE $1
    `;
    const params: any[] = [`%${searchTerm}%`];

    if (category) {
      queryText += ' AND bp.category = $2';
      params.push(category);
    }

    queryText += ' ORDER BY bp.name LIMIT 50';

    const result = await query(queryText, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
});

export default router;
