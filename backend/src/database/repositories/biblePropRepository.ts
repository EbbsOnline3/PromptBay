import { getDatabase } from '../connection.js';

interface BibleProp {
  id: string;
  user_id: string;
  name: string;
  description: string;
  owner_character_id: string | null;
  significance: string;
  appearance_in_scenes: string;
  created_at: string;
  updated_at: string;
}

interface CreatePropInput {
  id: string;
  user_id: string;
  name?: string;
  description?: string;
  owner_character_id?: string;
  significance?: string;
  appearance_in_scenes?: string;
}

export function createProp(input: CreatePropInput): BibleProp {
  const db = getDatabase();
  const stmt = db.prepare(
    'INSERT INTO bible_props (id, user_id, name, description, owner_character_id, significance, appearance_in_scenes) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  stmt.run(input.id, input.user_id, input.name || 'Unnamed Prop', input.description || '', input.owner_character_id || null, input.significance || '', input.appearance_in_scenes || '');
  return getPropById(input.id)!;
}

export function getPropById(id: string): BibleProp | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM bible_props WHERE id = ?').get(id) as BibleProp | undefined;
}

export function getPropsByUserId(userId: string): BibleProp[] {
  const db = getDatabase();
  return db.prepare('SELECT * FROM bible_props WHERE user_id = ? ORDER BY created_at DESC').all(userId) as BibleProp[];
}

export function updateProp(id: string, updates: Partial<Omit<BibleProp, 'id' | 'user_id' | 'created_at' | 'updated_at'>>): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  const fieldMap: Record<string, string> = {
    name: 'name', description: 'description', owner_character_id: 'owner_character_id',
    significance: 'significance', appearance_in_scenes: 'appearance_in_scenes',
  };

  for (const [key, col] of Object.entries(fieldMap)) {
    if ((updates as any)[key] !== undefined) {
      fields.push(`${col} = ?`);
      values.push((updates as any)[key]);
    }
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE bible_props SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteProp(id: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM bible_props WHERE id = ?').run(id);
}