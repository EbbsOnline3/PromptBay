import { getDatabase } from '../connection.js';

interface VideoProject {
  id: string;
  user_id: string;
  name: string;
  clips: string;
  created_at: string;
  updated_at: string;
}

interface CreateProjectInput {
  id: string;
  user_id: string;
  name?: string;
  clips?: object[];
}

export function createProject(input: CreateProjectInput): VideoProject {
  const db = getDatabase();
  const stmt = db.prepare(
    'INSERT INTO video_projects (id, user_id, name, clips) VALUES (?, ?, ?, ?)'
  );
  stmt.run(input.id, input.user_id, input.name || 'Untitled Project', JSON.stringify(input.clips || []));
  return getProjectById(input.id)!;
}

export function getProjectById(id: string): VideoProject | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM video_projects WHERE id = ?').get(id) as VideoProject | undefined;
}

export function getProjectsByUserId(userId: string): VideoProject[] {
  const db = getDatabase();
  return db.prepare('SELECT * FROM video_projects WHERE user_id = ? ORDER BY updated_at DESC').all(userId) as VideoProject[];
}

export function updateProject(id: string, updates: { name?: string; clips?: object[] }): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.clips !== undefined) { fields.push('clips = ?'); values.push(JSON.stringify(updates.clips)); }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE video_projects SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteProject(id: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM video_projects WHERE id = ?').run(id);
}