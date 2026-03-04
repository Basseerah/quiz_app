/**
 * Database Connection & Initialization
 * Uses better-sqlite3 for synchronous SQLite operations
 * Single file database: database.db
 */
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_PATH || './database.db';
const resolvedPath = path.resolve(process.cwd(), DB_PATH);

let db: Database.Database;

export function getDb(): Database.Database {
    if (!db) {
        // Ensure directory exists
        const dir = path.dirname(resolvedPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        db = new Database(resolvedPath, {
            verbose: undefined,
        });

        // Enable WAL mode for better concurrent read performance
        db.pragma('journal_mode = WAL');
        db.pragma('foreign_keys = ON');

        // Initialize schema on first connection
        initializeDatabase(db);
    }
    return db;
}

function initializeDatabase(db: Database.Database): void {
    // Users table
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      streak INTEGER DEFAULT 0,
      lastActiveDate TEXT,
      level INTEGER DEFAULT 1,
      totalXp INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

    // Quizzes table
    db.exec(`
    CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT DEFAULT 'medium',
      score INTEGER DEFAULT 0,
      totalQuestions INTEGER NOT NULL,
      timeTaken INTEGER DEFAULT 0,
      source TEXT DEFAULT 'wikipedia',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

    // Quiz questions table
    db.exec(`
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quizId INTEGER NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      correctAnswer TEXT NOT NULL,
      userAnswer TEXT,
      isCorrect INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (quizId) REFERENCES quizzes(id) ON DELETE CASCADE
    );
  `);

    console.log('[DB] Database initialized successfully');
}

export default getDb;
