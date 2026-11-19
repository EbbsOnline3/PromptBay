import { getDatabase } from '../connection.js';

interface Settings {
  user_id: string;
  notifications: string;
  privacy: string;
  appearance: string;
  updated_at: string;
}

export function getSettings(userId: string): Settings {
  const db = getDatabase();
  let settings = db.prepare('SELECT * FROM settings WHERE user_id = ?').get(userId) as Settings | undefined;

  if (!settings) {
    db.prepare('INSERT INTO settings (user_id) VALUES (?)').run(userId);
    settings = db.prepare('SELECT * FROM settings WHERE user_id = ?').get(userId) as Settings;
  }

  return settings;
}

export function updateSettings(
  userId: string,
  updates: { notifications?: object; privacy?: object; appearance?: object }
): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.notifications !== undefined) {
    fields.push('notifications = ?');
    values.push(JSON.stringify(updates.notifications));
  }
  if (updates.privacy !== undefined) {
    fields.push('privacy = ?');
    values.push(JSON.stringify(updates.privacy));
  }
  if (updates.appearance !== undefined) {
    fields.push('appearance = ?');
    values.push(JSON.stringify(updates.appearance));
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now')");
    values.push(userId);
    db.prepare(`UPDATE settings SET ${fields.join(', ')} WHERE user_id = ?`).run(...values);
  }
}

export function deleteSettings(userId: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM settings WHERE user_id = ?').run(userId);
}