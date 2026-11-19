import { Router, Request, Response } from 'express';
import { createUser, getUserByEmail, getUserById, verifyPassword, updateUser, deleteUser } from '../database/repositories/userRepository.js';
import { createSession, requireAuth } from '../middleware/auth.js';
import { timingSafeEqual } from 'node:crypto';

export const authRouter = Router();

authRouter.post('/admin-signin', (req: Request, res: Response) => {
  const { username, password } = req.body;
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword) { res.status(503).json({ error: 'Admin login is not configured.' }); return; }
  if (typeof username !== 'string' || typeof password !== 'string' || password.length > 256) { res.status(401).json({ error: 'Invalid admin credentials.' }); return; }
  const suppliedUser = Buffer.from(String(username || ''));
  const expectedUserBuffer = Buffer.from(expectedUser);
  const suppliedPassword = Buffer.from(String(password || ''));
  const expectedPasswordBuffer = Buffer.from(expectedPassword);
  const valid = suppliedUser.length === expectedUserBuffer.length && timingSafeEqual(suppliedUser, expectedUserBuffer)
    && suppliedPassword.length === expectedPasswordBuffer.length && timingSafeEqual(suppliedPassword, expectedPasswordBuffer);
  if (!valid) { res.status(401).json({ error: 'Invalid admin credentials.' }); return; }
  res.json({ success: true, token: createSession({ sub: expectedUser, role: 'admin' }), admin: { username: expectedUser, role: 'superadmin' } });
});

authRouter.get('/me', requireAuth, (req: Request, res: Response) => {
  const user = getUserById(req.identity!.sub);
  if (!user) { res.status(401).json({ error: 'Unauthorized' }); return; }
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

authRouter.put('/profile', requireAuth, (req: Request, res: Response) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: 'Enter a valid name and email.' }); return; }
  const existing = getUserByEmail(email);
  if (existing && existing.id !== req.identity!.sub) { res.status(409).json({ error: 'Email is already in use.' }); return; }
  const current = getUserById(req.identity!.sub);
  if (!current || !verifyPassword(current.email, String(req.body.currentPassword || ''))) { res.status(401).json({ error: 'Enter your current password to update your profile.' }); return; }
  updateUser(req.identity!.sub, { name, email });
  res.json({ user: { id: req.identity!.sub, name, email } });
});

authRouter.post('/signup', (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string' || !name.trim() || !email.trim() || !password) {
    res.status(400).json({ error: 'Missing fields', message: 'Name, email, and password are required.' });
    return;
  }

  if (name.trim().length > 100 || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Invalid fields', message: 'Enter a valid name and email.' });
    return;
  }

  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Weak password', message: 'Password must be 8 to 128 characters.' });
    return;
  }

  const existing = getUserByEmail(email as string);
  if (existing) {
    res.status(409).json({ error: 'Email taken', message: 'An account with this email already exists.' });
    return;
  }

  const id = crypto.randomUUID();
  const user = createUser({ id, name: name as string, email: email as string, password: password as string });

  res.status(201).json({
    success: true,
    token: createSession({ sub: user.id, role: 'user' }),
    user: { id: user.id, name: user.name, email: user.email },
  });
});

authRouter.post('/signin', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password || password.length > 128) {
    res.status(400).json({ error: 'Missing fields', message: 'Email and password are required.' });
    return;
  }

  const user = verifyPassword(email as string, password as string);
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials', message: 'Incorrect email or password.' });
    return;
  }

  res.json({
    success: true,
    token: createSession({ sub: user.id, role: 'user' }),
    user: { id: user.id, name: user.name, email: user.email },
  });
});

authRouter.put('/password', requireAuth, (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Missing fields', message: 'Current password and new password are required.' });
    return;
  }

  const user = verifyPassword(getUserById(req.identity!.sub)?.email || '', currentPassword as string);
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials', message: 'Current password is incorrect.' });
    return;
  }

  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    res.status(400).json({ error: 'Weak password', message: 'New password must be 8 to 128 characters.' });
    return;
  }

  updateUser(user.id, { password: newPassword as string });

  res.json({ success: true, message: 'Password updated successfully.' });
});

authRouter.delete('/account', requireAuth, (req: Request, res: Response) => {
  const { password } = req.body;

  if (!password) {
    res.status(400).json({ error: 'Missing fields', message: 'Password is required.' });
    return;
  }

  const email = getUserById(req.identity!.sub)?.email || '';
  const user = verifyPassword(email, password as string);
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials', message: 'Incorrect email or password.' });
    return;
  }

  deleteUser(user.id);

  res.json({ success: true, message: 'Account deleted successfully.' });
});
