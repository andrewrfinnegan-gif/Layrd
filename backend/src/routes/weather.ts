import express, { Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCurrentWeather, getTomorrowMorningWeather } from '../services/weatherService';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';

const router = express.Router();

// Get current weather for user's location
router.get('/current', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    // Get user's location from preferences
    const result = await query(
      'SELECT location_lat, location_lng FROM user_preferences WHERE user_id = $1',
      [req.user!.id]
    );

    if (result.rows.length === 0 || !result.rows[0].location_lat) {
      throw new AppError('Location not set. Please update your profile.', 400);
    }

    const { location_lat, location_lng } = result.rows[0];

    const weather = await getCurrentWeather(location_lat, location_lng);

    res.json({
      success: true,
      data: weather
    });
  } catch (error) {
    next(error);
  }
});

// Get tomorrow morning weather
router.get('/tomorrow', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    // Get user's location and run time from preferences
    const result = await query(
      'SELECT location_lat, location_lng, typical_run_time FROM user_preferences WHERE user_id = $1',
      [req.user!.id]
    );

    if (result.rows.length === 0 || !result.rows[0].location_lat) {
      throw new AppError('Location not set. Please update your profile.', 400);
    }

    const { location_lat, location_lng, typical_run_time } = result.rows[0];

    const weather = await getTomorrowMorningWeather(
      location_lat,
      location_lng,
      typical_run_time || '06:00:00'
    );

    res.json({
      success: true,
      data: weather
    });
  } catch (error) {
    next(error);
  }
});

export default router;
