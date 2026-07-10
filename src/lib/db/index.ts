import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { ALL_SCHEMAS } from './schema';

let dbInstance: Database.Database | null = null;

export function getDB(): Database.Database {
  if (dbInstance) return dbInstance;

  const dbPath = process.env.DB_PATH || './data/hot-monitor.db';
  const absPath = path.resolve(process.cwd(), dbPath);

  const dir = path.dirname(absPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  dbInstance = new Database(absPath);
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');

  for (const sql of ALL_SCHEMAS) {
    dbInstance.exec(sql);
  }

  return dbInstance;
}

export function closeDB(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
