import { Router, Request, Response } from 'express';
import { generateImage } from '../services/together.js';

export const imageRouter = Router();

imageRouter.post('/generate', async (req: Request, res: Response) => {
  const { prompt, negativePrompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Missing prompt', message: 'Please provide a prompt string.' });
    return;
  }

  try {
    const result = await generateImage({
      prompt,
      negativePrompt: negativePrompt || 'blurry, low quality, distorted, deformed, watermark, text',
    });

    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Image generation failed');
    res.status(500).json({
      error: 'Generation failed',
      message: 'Failed to generate image. Please try again later.',
    });
  }
});
