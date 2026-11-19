import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './database/schema.js';
import { closeDatabase } from './database/connection.js';
import { authRouter } from './routes/auth.js';
import { promptsRouter } from './routes/prompts.js';
import { bibleRouter } from './routes/bible.js';
import { settingsRouter } from './routes/settings.js';
import { projectsRouter } from './routes/projects.js';


// Load .env BEFORE anything else
const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, '..', '.env');
const result = config({ path: envPath });

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('Set SESSION_SECRET to a random value of at least 32 characters in backend/.env');
}

initializeDatabase();

if (result.error) {
  console.warn('⚠️  Could not load .env file:', result.error.message);
  console.warn('   Looking at:', envPath);
} else {
  console.log('✅ .env loaded from:', envPath);
}

// NOW import everything else
import express from 'express';
import cors from 'cors';
import { storyRouter } from './routes/story.js';
import { imageRouter } from './routes/image.js';
import { healthRouter } from './routes/health.js';
import { rateLimiter, authRateLimiter, generationRateLimiter } from './middleware/rateLimit.js';
import { requestLogger } from './middleware/logger.js';
import { adminRouter } from './routes/admin.js';
import { feedbackRouter } from './routes/feedback.js';
import { requireAdmin, requireAuth } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 3001;



// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(express.json({ limit: '5mb' }));
app.use(rateLimiter);
app.use(requestLogger);

// Routes
app.use('/api/admin', requireAdmin, adminRouter);
app.use('/api/feedback', feedbackRouter);
app.use('/api/admin/feedback', feedbackRouter);
app.use('/api/health', healthRouter);
app.use('/api/story', generationRateLimiter, storyRouter);
app.use('/api/image', generationRateLimiter, imageRouter);
app.use('/api/auth', authRateLimiter, authRouter);
app.use('/api/prompts', requireAuth, promptsRouter);
app.use('/api/bible', requireAuth, bibleRouter);
app.use('/api/settings', requireAuth, settingsRouter);
app.use('/api/projects', requireAuth, projectsRouter);

// 404 for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'Not found', message: 'This API endpoint does not exist.' });
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Unhandled error:', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down...');
  closeDatabase();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`\n🚀 PromptBay API running on http://localhost:${PORT}`);
  console.log(`📡 Accepting requests from: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log(`⏱️  Rate limit: ${process.env.RATE_LIMIT_MAX || '20'} requests per ${Math.ceil(parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10) / 1000)}s`);
  console.log(`🔑 Groq API: ${process.env.GROQ_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`🔑 Together AI: ${process.env.TOGETHER_API_KEY ? '✅ Configured' : '❌ Missing'}\n`);
});
