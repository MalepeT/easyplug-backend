import sqlite3 from "sqlite3";
import { open } from "sqlite";

let db;

export async function getDb() {
  if (db) return db;

  db = await open({
    filename: "./todos.sqlite",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL CHECK (TRIM(title) <> ''),
      description TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT
    );
  `);

  return db;
}
