import { getDatabase } from '../connection.js';

interface BibleLocation {
  id: string;
  user_id: string;
  name: string;
  dimensions: string;
  wall_color: string;
  floor_type: string;
  lighting_conditions: string;
  fixed_props: string;
  atmosphere_description: string;
  camera_blocking_zones: string;
  created_at: string;
  updated_at: string;
}

interface CreateLocationInput {
  id: string;
  user_id: string;
  name?: string;
  dimensions?: string;
  wall_color?: string;
  floor_type?: string;
  lighting_conditions?: string;
  fixed_props?: string;
  atmosphere_description?: string;
  camera_blocking_zones?: string;
}

export function createLocation(input: CreateLocationInput): BibleLocation {
  const db = getDatabase();
  const stmt = db.prepare(
    'INSERT INTO bible_locations (id, user_id, name, dimensions, wall_color, floor_type, lighting_conditions, fixed_props, atmosphere_description, camera_blocking_zones) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  stmt.run(input.id, input.user_id, input.name || 'Unnamed Location', input.dimensions || '', input.wall_color || '', input.floor_type || '', input.lighting_conditions || '', input.fixed_props || '', input.atmosphere_description || '', input.camera_blocking_zones || '');
  return getLocationById(input.id)!;
}

export function getLocationById(id: string): BibleLocation | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM bible_locations WHERE id = ?').get(id) as BibleLocation | undefined;
}

export function getLocationsByUserId(userId: string): BibleLocation[] {
  const db = getDatabase();
  return db.prepare('SELECT * FROM bible_locations WHERE user_id = ? ORDER BY created_at DESC').all(userId) as BibleLocation[];
}

export function updateLocation(id: string, updates: Partial<Omit<BibleLocation, 'id' | 'user_id' | 'created_at' | 'updated_at'>>): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  const fieldMap: Record<string, string> = {
    name: 'name', dimensions: 'dimensions', wall_color: 'wall_color', floor_type: 'floor_type',
    lighting_conditions: 'lighting_conditions', fixed_props: 'fixed_props',
    atmosphere_description: 'atmosphere_description', camera_blocking_zones: 'camera_blocking_zones',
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
    db.prepare(`UPDATE bible_locations SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteLocation(id: string): void {
  const db = getDatabase();
  db.prepare('DELETE FROM bible_locations WHERE id = ?').run(id);
}