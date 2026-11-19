import { getDatabase } from '../connection.js';

interface Prompt {
  id: string;
  user_id: string;
  type: 'story' | 'image' | 'flyer' | 'logo' | 'video';
  prompt: string | null;
  form_data: string | null;
  created_at: string;
}

interface CreatePromptInput {
  id: string;
  user_id: string;
  type: 'story' | 'image' | 'flyer' | 'logo' | 'video';
  prompt: string;
  form_data?: string 
}

export function createPrompt(input: CreatePromptInput): Prompt {
  const db = getDatabase();
  const stmt = db.prepare(
    'INSERT INTO prompts (id, user_id, type, prompt, form_data) VALUES (?, ?, ?, ?, ?)'
  );
  stmt.run(input.id, input.user_id, input.type, input.prompt, input.form_data || null);
  return getPromptById(input.id)!;
}

export function getPromptById(id: string): Prompt | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM prompts WHERE id = ?').get(id) as Prompt | undefined;
}

export function getPromptsByUserId(
  userId: string,
  options?: { type?: string; search?: string; limit?: number; offset?: number }
): { prompts: Prompt[]; total: number } {
  const db = getDatabase();

  let whereClause = 'WHERE user_id = ?';
  const params: any[] = [userId];

  if (options?.type) {
    whereClause += ' AND type = ?';
    params.push(options.type);
  }

  if (options?.search) {
    whereClause += ' AND prompt LIKE ?';
    params.push(`%${options.search}%`);
  }

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM prompts ${whereClause}`).get(...params) as { count: number };
  const total = countRow.count;

  let query = `SELECT * FROM prompts ${whereClause} ORDER BY created_at DESC`;
  const queryParams = [...params];

  if (options?.limit !== undefined) {
    query += ' LIMIT ?';
    queryParams.push(options.limit);
  }
  if (options?.offset !== undefined) {
    query += ' OFFSET ?';
    queryParams.push(options.offset);
  }

  const prompts = db.prepare(query).all(...queryParams) as Prompt[];

  return { prompts, total };
}

export function deletePrompt(id: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM prompts WHERE id = ?').run(id);
}

export function deleteAllPromptsByUserId(userId: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM prompts WHERE user_id = ?').run(userId);
}

export function getPromptCountByUserId(userId: string): number {
  const db = getDatabase();
  const row = db.prepare('SELECT COUNT(*) as count FROM prompts WHERE user_id = ?').get(userId) as { count: number };
  return row.count;
}