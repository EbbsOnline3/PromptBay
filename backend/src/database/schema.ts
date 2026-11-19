// @ts-ignore - connection.ts is outside the configured rootDir for this project
import { getDatabase } from './connection.js';

export function initializeDatabase(): void {
  const db = getDatabase();

  db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Prompt history
    CREATE TABLE IF NOT EXISTS prompts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('story', 'image', 'flyer', 'logo', 'video')),
      prompt TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Bible characters
    CREATE TABLE IF NOT EXISTS bible_characters (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Unnamed Character',
      description TEXT NOT NULL DEFAULT '',
      outfit_blocks TEXT NOT NULL DEFAULT '',
      seed INTEGER,
      reference_image TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Bible locations
    CREATE TABLE IF NOT EXISTS bible_locations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Unnamed Location',
      dimensions TEXT NOT NULL DEFAULT '',
      wall_color TEXT NOT NULL DEFAULT '',
      floor_type TEXT NOT NULL DEFAULT '',
      lighting_conditions TEXT NOT NULL DEFAULT '',
      fixed_props TEXT NOT NULL DEFAULT '',
      atmosphere_description TEXT NOT NULL DEFAULT '',
      camera_blocking_zones TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Bible props
    CREATE TABLE IF NOT EXISTS bible_props (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Unnamed Prop',
      description TEXT NOT NULL DEFAULT '',
      owner_character_id TEXT,
      significance TEXT NOT NULL DEFAULT '',
      appearance_in_scenes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Video projects
    CREATE TABLE IF NOT EXISTS video_projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Untitled Project',
      clips TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- User settings
    CREATE TABLE IF NOT EXISTS settings (
      user_id TEXT PRIMARY KEY,
      notifications TEXT NOT NULL DEFAULT '{}',
      privacy TEXT NOT NULL DEFAULT '{}',
      appearance TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_prompts_user_id ON prompts(user_id);
    CREATE INDEX IF NOT EXISTS idx_prompts_type ON prompts(type);
    CREATE INDEX IF NOT EXISTS idx_bible_characters_user_id ON bible_characters(user_id);
    CREATE INDEX IF NOT EXISTS idx_bible_locations_user_id ON bible_locations(user_id);
    CREATE INDEX IF NOT EXISTS idx_bible_props_user_id ON bible_props(user_id);
    CREATE INDEX IF NOT EXISTS idx_video_projects_user_id ON video_projects(user_id);



    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    
    CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    user_name TEXT NOT NULL DEFAULT 'Anonymous',
    user_email TEXT,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    category TEXT NOT NULL CHECK(category IN ('bug', 'feature', 'praise', 'complaint', 'other')),
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'reviewed', 'resolved')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );
  
  CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
  CREATE INDEX IF NOT EXISTS idx_feedback_category ON feedback(category);
  CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);

  `);
  
  try {
    db.exec('ALTER TABLE prompts ADD COLUMN form_data TEXT');
  } catch {
    // Column already exists — ignore
  }

  console.log('✅ Database tables initialized');
}