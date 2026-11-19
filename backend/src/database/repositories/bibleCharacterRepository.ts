import { getDatabase } from '../connection.js';

interface BibleCharacter {
  id: string;
  user_id: string;
  name: string;
  description: string;
  outfit_blocks: string;
  seed: number | null;
  reference_image: string | null;
  created_at: string;
  updated_at: string;
}

interface CreateCharacterInput {
  id: string;
  user_id: string;
  name?: string;
  description?: string;
  outfit_blocks?: string;
  seed?: number;
  reference_image?: string;
}

export function createCharacter(input: CreateCharacterInput): BibleCharacter {
  const db = getDatabase();
  const stmt = db.prepare(
    'INSERT INTO bible_characters (id, user_id, name, description, outfit_blocks, seed, reference_image) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  stmt.run(input.id, input.user_id, input.name || 'Unnamed Character', input.description || '', input.outfit_blocks || '', input.seed || null, input.reference_image || null);
  return getCharacterById(input.id)!;
}

export function getCharacterById(id: string): BibleCharacter | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM bible_characters WHERE id = ?').get(id) as BibleCharacter | undefined;
}

export function getCharactersByUserId(userId: string): BibleCharacter[] {
  const db = getDatabase();
  return db.prepare('SELECT * FROM bible_characters WHERE user_id = ? ORDER BY created_at DESC').all(userId) as BibleCharacter[];
}

export function updateCharacter(id: string, updates: Partial<Omit<BibleCharacter, 'id' | 'user_id' | 'created_at' | 'updated_at'>>): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.description !== undefined) { fields.push('description = ?'); values.push(updates.description); }
  if (updates.outfit_blocks !== undefined) { fields.push('outfit_blocks = ?'); values.push(updates.outfit_blocks); }
  if (updates.seed !== undefined) { fields.push('seed = ?'); values.push(updates.seed); }
  if (updates.reference_image !== undefined) { fields.push('reference_image = ?'); values.push(updates.reference_image); }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now')");
    values.push(id);
    db.prepare(`UPDATE bible_characters SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteCharacter(id: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM bible_characters WHERE id = ?').run(id);
}