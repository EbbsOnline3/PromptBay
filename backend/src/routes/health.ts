import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      groq: !!process.env.GROQ_API_KEY,
      together: !!process.env.TOGETHER_API_KEY,
    },
  });
});