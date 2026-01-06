import express, { Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import Joi from 'joi';

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.email, u.name, u.created_at, up.*
       FROM users u
       LEFT JOIN user_preferences up ON u.id = up.user_id
       WHERE u.id = $1`,
      [req.user!.id]
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Update user preferences
const preferencesSchema = Joi.object({
  locationLat: Joi.number().min(-90).max(90).optional(),
  locationLng: Joi.number().min(-180).max(180).optional(),
  locationName: Joi.string().optional(),
  temperaturePreference: Joi.string().valid('fahrenheit', 'celsius').optional(),
  runsHotCold: Joi.string().valid('hot', 'cold', 'neutral').optional(),
  typicalRunTime: Joi.string().pattern(/^\d{2}:\d{2}:\d{2}$/).optional(),
  typicalRunIntensity: Joi.string().valid('easy', 'moderate', 'hard').optional(),
  notificationEnabled: Joi.boolean().optional(),
  notificationTime: Joi.string().pattern(/^\d{2}:\d{2}:\d{2}$/).optional()
});

router.put('/preferences', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { error, value } = preferencesSchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    Object.entries(value).forEach(([key, val]) => {
      if (val !== undefined) {
        // Convert camelCase to snake_case
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        updates.push(`${snakeKey} = $${paramIndex}`);
        params.push(val);
        paramIndex++;
      }
    });

    if (updates.length === 0) {
      throw new AppError('No valid updates provided', 400);
    }

    params.push(req.user!.id);

    const result = await query(
      `UPDATE user_preferences
       SET ${updates.join(', ')}
       WHERE user_id = $${paramIndex}
       RETURNING *`,
      params
    );

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

export default router;
