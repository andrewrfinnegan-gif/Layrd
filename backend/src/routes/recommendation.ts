import express, { Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getTomorrowMorningWeather } from '../services/weatherService';
import { generateRecommendation, saveRecommendation } from '../services/recommendationService';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';

const router = express.Router();

// Get today's recommendation
router.get('/today', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const userId = req.user!.id;

    // Get user preferences and location
    const prefsResult = await query(
      'SELECT * FROM user_preferences WHERE user_id = $1',
      [userId]
    );

    if (prefsResult.rows.length === 0 || !prefsResult.rows[0].location_lat) {
      throw new AppError('Please set your location in preferences', 400);
    }

    const prefs = prefsResult.rows[0];

    // Get weather
    const weather = await getTomorrowMorningWeather(
      prefs.location_lat,
      prefs.location_lng,
      prefs.typical_run_time || '06:00:00'
    );

    // Generate recommendation
    const recommendation = await generateRecommendation(
      userId,
      weather,
      {
        runsHotCold: prefs.runs_hot_cold || 'neutral',
        typicalRunIntensity: prefs.typical_run_intensity || 'moderate'
      }
    );

    // Save recommendation
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [hours, minutes] = (prefs.typical_run_time || '06:00:00').split(':');
    tomorrow.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    await saveRecommendation(userId, tomorrow, weather, recommendation);

    res.json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    next(error);
  }
});

// Get recommendation history
router.get('/history', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const userId = req.user!.id;
    const limit = parseInt(req.query.limit as string) || 30;

    const result = await query(
      `SELECT * FROM recommendations
       WHERE user_id = $1
       ORDER BY recommendation_date DESC, recommendation_time DESC
       LIMIT $2`,
      [userId, limit]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Submit feedback on a recommendation
router.post('/:id/feedback', authenticateToken, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { feedbackType, actualItemsWorn, notes } = req.body;

    if (!['too_hot', 'too_cold', 'just_right'].includes(feedbackType)) {
      throw new AppError('Invalid feedback type', 400);
    }

    // Update recommendation feedback
    await query(
      'UPDATE recommendations SET user_feedback = $1 WHERE id = $2 AND user_id = $3',
      [feedbackType, id, req.user!.id]
    );

    // Insert detailed feedback
    await query(
      `INSERT INTO recommendation_feedback
       (recommendation_id, user_id, feedback_type, actual_items_worn, notes)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, req.user!.id, feedbackType, JSON.stringify(actualItemsWorn || []), notes]
    );

    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
