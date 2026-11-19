import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.resolve(import.meta.dirname, '..', '..', 'promptbay.db');

let db: Database.Database;

export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    console.log(`📦 Database connected: ${DB_PATH}`);
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    console.log('📦 Database connection closed');
  }
}