import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, "anchor.db"));

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS check_ins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    sleep_hours REAL NOT NULL,
    trained INTEGER NOT NULL DEFAULT 0,
    training_note TEXT,
    social_interaction INTEGER NOT NULL DEFAULT 0,
    social_description TEXT,
    agency_action INTEGER NOT NULL DEFAULT 0,
    agency_description TEXT,
    mood INTEGER NOT NULL,
    mind_note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS weekly_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start TEXT NOT NULL UNIQUE,
    review_text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export default db;

export type CheckIn = {
  id: number;
  date: string;
  sleep_hours: number;
  trained: number;
  training_note: string | null;
  social_interaction: number;
  social_description: string | null;
  agency_action: number;
  agency_description: string | null;
  mood: number;
  mind_note: string | null;
  created_at: string;
};

export type WeeklyReview = {
  id: number;
  week_start: string;
  review_text: string;
  created_at: string;
};
