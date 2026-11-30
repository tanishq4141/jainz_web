import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface AccessRequestRecord {
  id: string;
  name: string;
  studio: string;
  email: string;
  role: string;
  format: string;
  logline: string;
  source: string;
  createdAt: string;
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "cineagent.db");

const globalForDb = globalThis as unknown as {
  __cineagentDb?: DatabaseSync;
};

function getDb(): DatabaseSync {
  if (globalForDb.__cineagentDb) {
    return globalForDb.__cineagentDb;
  }

  mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS access_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      studio TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      format TEXT NOT NULL,
      logline TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'modal',
      created_at TEXT NOT NULL
    );
  `);

  globalForDb.__cineagentDb = db;
  return db;
}

export function insertAccessRequest(record: AccessRequestRecord): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO access_requests (
      id, name, studio, email, role, format, logline, source, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    record.id,
    record.name,
    record.studio,
    record.email,
    record.role,
    record.format,
    record.logline,
    record.source,
    record.createdAt,
  );
}

export function countAccessRequests(): number {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(*) as total FROM access_requests")
    .get() as { total?: number } | undefined;
  return Number(row?.total ?? 0);
}
