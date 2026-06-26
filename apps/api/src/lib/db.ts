/**
 * Database layer using Node.js 22+ built-in sqlite module.
 *
 * In production/local dev, swap this for the Prisma client (prisma.ts).
 * This file exists for environments where Prisma binary download is unavailable.
 */

import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";

const DB_PATH =
  process.env.DATABASE_URL?.replace("file:", "") ??
  path.join(process.cwd(), "dev.db");

// Ensure directory exists
const dbDir = path.dirname(path.resolve(DB_PATH));
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

// ─────────────────────────────────────────────
// Schema bootstrap (idempotent)
// ─────────────────────────────────────────────

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS Resource (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      title TEXT NOT NULL,
      favicon TEXT,
      context TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Learning',
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      reminderAt TEXT,
      completedAt TEXT,
      completionOutcome TEXT,
      completionNote TEXT
    );

    CREATE TABLE IF NOT EXISTS Category (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      isDefault INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_resource_status ON Resource(status);
    CREATE INDEX IF NOT EXISTS idx_resource_reminderAt ON Resource(reminderAt);
    CREATE INDEX IF NOT EXISTS idx_resource_category ON Resource(category);
    CREATE INDEX IF NOT EXISTS idx_resource_createdAt ON Resource(createdAt);
    CREATE INDEX IF NOT EXISTS idx_category_name ON Category(name);
  `);
}

export function seedDefaultCategories() {
  const categories = [
    "Learning",
    "Job Search",
    "Interview Prep",
    "Side Projects",
    "Work",
    "Research",
    "Random Rabbit Hole",
  ];

  const stmt = db.prepare(
    "INSERT OR IGNORE INTO Category (id, name, isDefault, createdAt) VALUES (?, ?, 1, ?)"
  );
  const now = new Date().toISOString();
  for (const name of categories) {
    stmt.run(crypto.randomUUID(), name, now);
  }
}
