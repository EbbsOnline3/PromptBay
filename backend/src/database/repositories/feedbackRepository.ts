import { getDatabase } from '../connection.js';

interface FeedbackItem {
  id: string;
  user_id: string | null;
  user_name: string;
  user_email: string | null;
  rating: number;
  category: 'bug' | 'feature' | 'praise' | 'complaint' | 'other';
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  created_at: string;
  updated_at: string;
}

interface CreateFeedbackInput {
  user_id?: string;
  user_name?: string;
  user_email?: string;
  rating: number;
  category: string;
  message: string;
}

export function createFeedback(input: CreateFeedbackInput): FeedbackItem {
  const db = getDatabase();
  const id = crypto.randomUUID();

  const stmt = db.prepare(
    `INSERT INTO feedback (id, user_id, user_name, user_email, rating, category, message)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  stmt.run(
    id,
    input.user_id || null,
    input.user_name || 'Anonymous',
    input.user_email || null,
    input.rating,
    input.category,
    input.message
  );

  return getFeedbackById(id)!;
}

export function getFeedbackById(id: string): FeedbackItem | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM feedback WHERE id = ?').get(id) as FeedbackItem | undefined;
}

export function getAllFeedback(options?: {
  status?: string;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): { feedback: FeedbackItem[]; total: number } {
  const db = getDatabase();

  let whereClause = 'WHERE 1=1';
  const params: any[] = [];

  if (options?.status && options.status !== 'all') {
    whereClause += ' AND status = ?';
    params.push(options.status);
  }

  if (options?.category && options.category !== 'all') {
    whereClause += ' AND category = ?';
    params.push(options.category);
  }

  if (options?.search) {
    whereClause += ' AND (message LIKE ? OR user_name LIKE ?)';
    params.push(`%${options.search}%`, `%${options.search}%`);
  }

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM feedback ${whereClause}`).get(...params) as { count: number };
  const total = countRow.count;

  let query = `SELECT * FROM feedback ${whereClause} ORDER BY created_at DESC`;
  const queryParams = [...params];

  if (options?.limit !== undefined) {
    query += ' LIMIT ?';
    queryParams.push(options.limit);
  }
  if (options?.offset !== undefined) {
    query += ' OFFSET ?';
    queryParams.push(options.offset);
  }

  const feedback = db.prepare(query).all(...queryParams) as FeedbackItem[];

  return { feedback, total };
}

export function updateFeedbackStatus(id: string, status: 'reviewed' | 'resolved'): void {
  const db = getDatabase();
  db.prepare("UPDATE feedback SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
}

export function deleteFeedback(id: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM feedback WHERE id = ?').run(id);
}

export function getFeedbackStats(): { total: number; newCount: number; reviewedCount: number; resolvedCount: number; avgRating: number } {
  const db = getDatabase();

  const total = (db.prepare('SELECT COUNT(*) as count FROM feedback').get() as { count: number }).count;
  const newCount = (db.prepare("SELECT COUNT(*) as count FROM feedback WHERE status = 'new'").get() as { count: number }).count;
  const reviewedCount = (db.prepare("SELECT COUNT(*) as count FROM feedback WHERE status = 'reviewed'").get() as { count: number }).count;
  const resolvedCount = (db.prepare("SELECT COUNT(*) as count FROM feedback WHERE status = 'resolved'").get() as { count: number }).count;
  const avgRow = db.prepare('SELECT AVG(rating) as avg FROM feedback').get() as { avg: number | null };
  const avgRating = avgRow.avg ? Math.round(avgRow.avg * 10) / 10 : 0;

  return { total, newCount, reviewedCount, resolvedCount, avgRating };
}