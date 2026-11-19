import { Router, Request, Response } from 'express';
import {
  getDashboardStats,
  getAnalytics,
  getAllUsers,
  getAllPrompts,
  getPromptCount,
  deletePromptById,
  deleteUserById,
  getSiteSettings,
  updateSiteSettings,
} from '../database/repositories/adminRepository.js';

export const adminRouter = Router();

adminRouter.get('/session', (_req: Request, res: Response) => {
  res.json({ admin: { id: process.env.ADMIN_USERNAME, username: process.env.ADMIN_USERNAME, role: 'superadmin' } });
});

// GET /api/admin/dashboard
adminRouter.get('/dashboard', (_req: Request, res: Response) => {
  try {
    const stats = getDashboardStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// GET /api/admin/analytics
adminRouter.get('/analytics', (_req: Request, res: Response) => {
  try {
    const data = getAnalytics();
    res.json({ success: true, ...data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// GET /api/admin/users
adminRouter.get('/users', (_req: Request, res: Response) => {
  try {
    const users = getAllUsers();
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// DELETE /api/admin/users/:id
adminRouter.delete('/users/:id', (req: Request, res: Response) => {
  try {
    deleteUserById(req.params.id as string);
    res.json({ success: true, message: 'User deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// GET /api/admin/prompts
adminRouter.get('/prompts', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const prompts = getAllPrompts(limit, offset);
    const total = getPromptCount();
    res.json({ success: true, prompts, total });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch prompts' });
  }
});

// DELETE /api/admin/prompts/:id
adminRouter.delete('/prompts/:id', (req: Request, res: Response) => {
  try {
    deletePromptById(req.params.id as string);
    res.json({ success: true, message: 'Prompt deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete prompt' });
  }
});

// GET /api/admin/settings
adminRouter.get('/settings', (_req: Request, res: Response) => {
  try {
    const settings = getSiteSettings();
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PUT /api/admin/settings
adminRouter.put('/settings', (req: Request, res: Response) => {
  try {
    updateSiteSettings(req.body);
    res.json({ success: true, message: 'Settings updated.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});
