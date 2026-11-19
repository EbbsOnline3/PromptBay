import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getDatabase } from '../database/connection.js';

export interface SessionIdentity { sub: string; role: 'user' | 'admin'; exp: number }
declare global { namespace Express { interface Request { identity?: SessionIdentity } } }

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('SESSION_SECRET must be set to a random value of at least 32 characters.');
  return value;
}

export function createSession(identity: Omit<SessionIdentity, 'exp'>): string {
  const payload = Buffer.from(JSON.stringify({ ...identity, exp: Date.now() + 12 * 60 * 60 * 1000 })).toString('base64url');
  const signature = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function readSession(token: string): SessionIdentity | null {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = createHmac('sha256', secret()).update(payload).digest();
  let actual: Buffer;
  try { actual = Buffer.from(signature, 'base64url'); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const identity = JSON.parse(Buffer.from(payload, 'base64url').toString()) as SessionIdentity;
    if (!identity.sub || !['user', 'admin'].includes(identity.role) || identity.exp <= Date.now()) return null;
    return identity;
  } catch { return null; }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.header('authorization')?.replace(/^Bearer\s+/i, '');
  const identity = token ? readSession(token) : null;
  if (!identity || identity.role !== 'user') { res.status(401).json({ error: 'Unauthorized' }); return; }
  const account = getDatabase().prepare('SELECT id FROM users WHERE id = ?').get(identity.sub);
  if (!account) { res.status(401).json({ error: 'Unauthorized' }); return; }
  req.identity = identity;
  const requestedUserId = (req.params.userId || req.query.userId || req.body?.userId) as string | undefined;
  if (requestedUserId && requestedUserId !== identity.sub) { res.status(403).json({ error: 'Forbidden' }); return; }
  const id = req.params.id;
  if (id) {
    const tableByRoute: Record<string, string> = {
      '/api/prompts': 'prompts', '/api/projects': 'video_projects',
      '/api/bible/characters': 'bible_characters', '/api/bible/locations': 'bible_locations', '/api/bible/props': 'bible_props',
    };
    const fullRoute = `${req.baseUrl}${req.path}`;
    const prefix = Object.keys(tableByRoute).find((route) => fullRoute.startsWith(route));
    if (prefix) {
      const owner = getDatabase().prepare(`SELECT user_id FROM ${tableByRoute[prefix]} WHERE id = ?`).get(id) as { user_id: string } | undefined;
      if (!owner || owner.user_id !== identity.sub) { res.status(404).json({ error: 'Not found' }); return; }
    }
  }
  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.header('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) { next(); return; }
  const identity = readSession(token);
  if (!identity || identity.role !== 'user') { res.status(401).json({ error: 'Unauthorized' }); return; }
  const account = getDatabase().prepare('SELECT id FROM users WHERE id = ?').get(identity.sub);
  if (!account) { res.status(401).json({ error: 'Unauthorized' }); return; }
  req.identity = identity;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = req.header('authorization')?.replace(/^Bearer\s+/i, '');
  const identity = token ? readSession(token) : null;
  if (!identity || identity.role !== 'admin') { res.status(401).json({ error: 'Unauthorized' }); return; }
  req.identity = identity;
  next();
}
