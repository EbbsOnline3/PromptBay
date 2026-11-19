import { Router, Request, Response } from 'express';
import { createPrompt, getPromptsByUserId, deletePrompt, deleteAllPromptsByUserId } from '../database/repositories/promptRepository.js';

export const promptsRouter = Router();

promptsRouter.get('/', (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  const type = req.query.type as string | undefined;
  const search = req.query.search as string | undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
  const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;

  if (!userId) {
    res.status(400).json({ error: 'Missing userId', message: 'userId query parameter is required.' });
    return;
  }

  const result = getPromptsByUserId(userId, { type, search, limit, offset });
  res.json({ success: true, ...result });
});

promptsRouter.post('/', (req: Request, res: Response) => {
  const { userId, type, prompt, formData } = req.body;

  if (!userId || !type || !prompt) {
    res.status(400).json({ error: 'Missing fields', message: 'userId, type, and prompt are required.' });
    return;
  }

  if (!['story', 'image', 'flyer', 'logo', 'video'].includes(type as string)) {
    res.status(400).json({ error: 'Invalid type', message: 'Type must be story, image, flyer, logo, or video.' });
    return;
  }

  const id = crypto.randomUUID();
  const result = createPrompt({
    id,
    user_id: userId as string,
    type: type as 'story' | 'image' | 'flyer' | 'logo' | 'video',
    prompt: prompt as string,
    form_data: formData ? JSON.stringify(formData) : undefined,
  });

  res.status(201).json({ success: true, prompt: result });
});

promptsRouter.delete('/:id', (req: Request, res: Response) => {
  deletePrompt(req.params.id as string);
  res.json({ success: true, message: 'Prompt deleted.' });
});

promptsRouter.delete('/user/:userId', (req: Request, res: Response) => {
  deleteAllPromptsByUserId(req.params.userId as string);
  res.json({ success: true, message: 'All prompts deleted.' });
});