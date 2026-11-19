import { Router, Request, Response } from 'express';
import { generateStory, enhancePrompt, generateStoryStream } from '../services/groq.js';

export const storyRouter = Router();

storyRouter.post('/generate', async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Missing prompt', message: 'Please provide a prompt string.' });
    return;
  }

  if (prompt.length > 10000) {
    res.status(400).json({ error: 'Prompt too long', message: 'Maximum 10,000 characters.' });
    return;
  }

  const stream = req.query.stream === 'true';

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    try {
      await generateStoryStream(prompt, (chunk) => {
        res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
      });
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      console.error('Stream error:', error);
      res.write(`data: ${JSON.stringify({ error: 'Generation failed' })}\n\n`);
      res.end();
    }
    return;
  }

  try {
    const story = await generateStory(prompt);
    res.json({ success: true, story, model: 'llama-3.3-70b-versatile' });
  } catch (error) {
    console.error('Story generation failed');
    res.status(500).json({
      error: 'Generation failed',
      message: 'Failed to generate story. Please try again later.',
    });
  }
});

storyRouter.post('/enhance', async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Missing prompt', message: 'Please provide a prompt string.' });
    return;
  }

  if (prompt.length > 10000) {
    res.status(400).json({ error: 'Prompt too long', message: 'Maximum 10,000 characters.' });
    return;
  }

  try {
    const enhanced = await enhancePrompt(prompt);
    res.json({ success: true, prompt: enhanced, model: 'llama-3.3-70b-versatile' });
  } catch (error) {
    console.error('Prompt enhancement failed');
    res.status(500).json({
      error: 'Enhancement failed',
      message: 'Failed to enhance prompt. Please try again later.',
    });
  }
});
