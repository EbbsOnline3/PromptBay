import { Router, Request, Response } from 'express';
import { optionalAuth, requireAdmin } from '../middleware/auth.js';
import {
  createFeedback,
  getAllFeedback,
  updateFeedbackStatus,
  deleteFeedback,
  getFeedbackStats,
} from '../database/repositories/feedbackRepository.js';

export const feedbackRouter = Router();

// POST /api/feedback — Submit feedback (public)
feedbackRouter.post('/', optionalAuth, (req: Request, res: Response) => {
  const { user_name, user_email, rating, category, message } = req.body;

  if (!rating || !category || !message) {
    res.status(400).json({
      error: 'Missing fields',
      message: 'Rating, category, and message are required.',
    });
    return;
  }

  if (rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Invalid rating', message: 'Rating must be between 1 and 5.' });
    return;
  }

  if (!['bug', 'feature', 'praise', 'complaint', 'other'].includes(category)) {
    res.status(400).json({ error: 'Invalid category', message: 'Invalid feedback category.' });
    return;
  }

  if (message.length < 10) {
    res.status(400).json({ error: 'Message too short', message: 'Please provide at least 10 characters.' });
    return;
  }

  if (message.length > 2000) {
    res.status(400).json({ error: 'Message too long', message: 'Maximum 2,000 characters.' });
    return;
  }

  try {
    const feedback = createFeedback({ user_id: req.identity?.sub, user_name: req.identity ? user_name : undefined, user_email: req.identity ? user_email : undefined, rating, category, message });
    res.status(201).json({ success: true, feedback });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// GET /api/admin/feedback — Get all feedback (admin)
feedbackRouter.get('/', requireAdmin, (req: Request, res: Response) => {
  try {
    const { status, category, search, limit, offset } = req.query;
    const result = getAllFeedback({
      status: status as string,
      category: category as string,
      search: search as string,
      limit: limit ? parseInt(limit as string) : undefined,
      offset: offset ? parseInt(offset as string) : undefined,
    });
    const stats = getFeedbackStats();
    res.json({ success: true, ...result, stats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

// PUT /api/admin/feedback/:id — Update feedback status (admin)
feedbackRouter.put('/:id', requireAdmin, (req: Request, res: Response) => {
  const { status } = req.body;
  if (!['reviewed', 'resolved'].includes(status)) {
    res.status(400).json({ error: 'Invalid status', message: 'Status must be reviewed or resolved.' });
    return;
  }
  try {
    updateFeedbackStatus(req.params.id as string, status);
    res.json({ success: true, message: `Feedback marked as ${status}.` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update feedback' });
  }
});

// DELETE /api/admin/feedback/:id — Delete feedback (admin)
feedbackRouter.delete('/:id', requireAdmin, (req: Request, res: Response) => {
  try {
    deleteFeedback(req.params.id as string);
    res.json({ success: true, message: 'Feedback deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
});
