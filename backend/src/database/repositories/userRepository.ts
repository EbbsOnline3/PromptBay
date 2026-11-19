import { getDatabase } from '../connection.js';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function matchesPassword(password: string, stored: string): boolean {
  if (!stored.startsWith('scrypt:')) {
    const provided = Buffer.from(password);
    const legacy = Buffer.from(stored);
    return provided.length === legacy.length && timingSafeEqual(provided, legacy);
  }
  const [, salt, hash] = stored.split(':');
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  created_at: string;
  updated_at: string;
}

interface CreateUserInput {
  id: string;
  name: string;
  email: string;
  password: string;
}

export function createUser(input: CreateUserInput): User {
  const db = getDatabase();
  const stmt = db.prepare(
    'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)'
  );
  stmt.run(input.id, input.name, input.email.toLowerCase().trim(), hashPassword(input.password));
  return getUserById(input.id)!;
}

export function getUserById(id: string): User | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
}

export function getUserByEmail(email: string): User | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase()) as User | undefined;
}

export function updateUser(id: string, updates: Partial<Pick<User, 'name' | 'email' | 'password'>>): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.email !== undefined) { fields.push('email = ?'); values.push(updates.email.toLowerCase()); }
  if (updates.password !== undefined) { fields.push('password = ?'); values.push(hashPassword(updates.password)); }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteUser(id: string): void {
  const db = getDatabase();
  const removeAccount = db.transaction(() => {
    db.prepare('DELETE FROM feedback WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
  });
  removeAccount();
}

export function verifyPassword(email: string, password: string): User | null {
  const user = getUserByEmail(email);
  if (!user || !matchesPassword(password, user.password)) return null;
  if (!user.password.startsWith('scrypt:')) updateUser(user.id, { password });
  return user;
}
