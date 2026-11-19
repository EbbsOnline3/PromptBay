import { Router, Request, Response } from 'express';
import { getSettings, updateSettings } from '../database/repositories/settingsRepository.js';

export const settingsRouter = Router();

settingsRouter.get('/:userId', (req: Request, res: Response) => {
  const settings = getSettings(req.params.userId as string);
  res.json({
    success: true,
    settings: {
      notifications: JSON.parse(settings.notifications),
      privacy: JSON.parse(settings.privacy),
      appearance: JSON.parse(settings.appearance),
    },
  });
});

settingsRouter.put('/:userId', (req: Request, res: Response) => {
  const { notifications, privacy, appearance } = req.body;
  updateSettings(req.params.userId as string, { notifications, privacy, appearance });
  res.json({ success: true, message: 'Settings updated.' });
});