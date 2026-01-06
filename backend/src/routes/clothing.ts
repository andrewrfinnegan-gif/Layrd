import express, { Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import Joi from 'joi';

const router = express.Router();

// Validation schema
const clothingItemSchema = Joi.object({
  name: Joi.string().required(),
  brandId: Joi.string().uuid().optional(),
  brandProductId: Joi.string().uuid().optional(),
  category: Joi.string().valid('top', 'bottom', 'jacket', 'shoes', 'accessories').required(),
  subcategory: Joi.string().optional(),
  color: Joi.string().optional(),
  imageUrl: Joi.string().uri().optional(),
  temperatureMin: Joi.number().optional(),
  temperatureMax: Joi.number().optional(),
  features: Joi.object().optional(),
  notes: Joi.string().optional()
});

// Get user's closet
router.get('/', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const result = await query(
      `SELECT ci.*, b.name as brand_name, b.logo_url as brand_logo
       FROM clothing_items ci
       LEFT JOIN brands b ON ci.brand_id = b.id
       WHERE ci.user_id = $1
       ORDER BY ci.favorite DESC, ci.created_at DESC`,
      [req.user!.id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Get single clothing item
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT ci.*, b.name as brand_name, b.logo_url as brand_logo
       FROM clothing_items ci
       LEFT JOIN brands b ON ci.brand_id = b.id
       WHERE ci.id = $1 AND ci.user_id = $2`,
      [id, req.user!.id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Clothing item not found', 404);
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Add clothing item to closet
router.post('/', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { error, value } = clothingItemSchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    const {
      name,
      brandId,
      brandProductId,
      category,
      subcategory,
      color,
      imageUrl,
      temperatureMin,
      temperatureMax,
      features,
      notes
    } = value;

    const result = await query(
      `INSERT INTO clothing_items
       (user_id, brand_id, brand_product_id, name, category, subcategory, color,
        image_url, temperature_min, temperature_max, features, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        req.user!.id,
        brandId || null,
        brandProductId || null,
        name,
        category,
        subcategory || null,
        color || null,
        imageUrl || null,
        temperatureMin || null,
        temperatureMax || null,
        JSON.stringify(features || {}),
        notes || null
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Update clothing item
router.put('/:id', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { error, value } = clothingItemSchema.validate(req.body);

    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    const {
      name,
      brandId,
      category,
      subcategory,
      color,
      imageUrl,
      temperatureMin,
      temperatureMax,
      features,
      notes
    } = value;

    const result = await query(
      `UPDATE clothing_items
       SET name = $1, brand_id = $2, category = $3, subcategory = $4, color = $5,
           image_url = $6, temperature_min = $7, temperature_max = $8,
           features = $9, notes = $10
       WHERE id = $11 AND user_id = $12
       RETURNING *`,
      [
        name,
        brandId || null,
        category,
        subcategory || null,
        color || null,
        imageUrl || null,
        temperatureMin || null,
        temperatureMax || null,
        JSON.stringify(features || {}),
        notes || null,
        id,
        req.user!.id
      ]
    );

    if (result.rows.length === 0) {
      throw new AppError('Clothing item not found', 404);
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Delete clothing item
router.delete('/:id', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM clothing_items WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user!.id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Clothing item not found', 404);
    }

    res.json({
      success: true,
      message: 'Clothing item deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// Toggle favorite
router.post('/:id/favorite', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `UPDATE clothing_items
       SET favorite = NOT favorite
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user!.id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Clothing item not found', 404);
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Increment times worn
router.post('/:id/worn', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    await query(
      `UPDATE clothing_items
       SET times_worn = times_worn + 1
       WHERE id = $1 AND user_id = $2`,
      [id, req.user!.id]
    );

    res.json({
      success: true,
      message: 'Usage tracked'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
