const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const dbPath = path.resolve(process.env.DB_PATH || './data/agrtech.db');

// Ensure the data directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

console.log('--- DB Connection Attempt ---');
console.log('Database:', dbPath);
console.log('-----------------------------');

let db = null;

/**
 * Initialize the sql.js database (async — must be called before any queries).
 * Loads existing database file if present, otherwise creates a new one.
 */
const initDatabase = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  return db;
};

/**
 * Save the in-memory database to disk.
 * Call this after write operations (INSERT/UPDATE/DELETE).
 */
const saveDatabase = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
};

/**
 * Convert sql.js result format to pg-compatible { rows: [...] } format.
 * sql.js returns: [{ columns: ['col1', 'col2'], values: [[val1, val2], ...] }]
 * We convert to: { rows: [{ col1: val1, col2: val2 }, ...] }
 */
const formatResult = (result) => {
  if (!result || result.length === 0) {
    return { rows: [] };
  }

  const { columns, values } = result[0];
  const rows = values.map(row => {
    const obj = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });

  return { rows };
};

/**
 * Compatibility wrapper that mimics the pg pool.query() interface.
 * Returns { rows: [...], changes: N, lastInsertRowid: N }
 */
const pool = {
  query: (sql, params = []) => {
    if (!db) {
      throw new Error('Database not initialized. Call initDatabase() first.');
    }

    const trimmed = sql.trim();
    const isSelect = /^(SELECT|PRAGMA|EXPLAIN|WITH)/i.test(trimmed);
    const hasReturning = /RETURNING\s+/i.test(trimmed);

    if (isSelect && !hasReturning) {
      // Pure SELECT query
      const result = db.exec(trimmed, params);
      return formatResult(result);
    }

    if (hasReturning) {
      // INSERT/UPDATE/DELETE with RETURNING clause
      const result = db.exec(trimmed, params);
      saveDatabase();
      return formatResult(result);
    }

    // INSERT / UPDATE / DELETE without RETURNING
    db.run(trimmed, params);
    const changes = db.getRowsModified();
    // Get last insert rowid
    const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
    const lastInsertRowid = lastIdResult.length > 0 ? lastIdResult[0].values[0][0] : 0;

    saveDatabase();

    return {
      rows: [],
      changes,
      lastInsertRowid,
    };
  },
};

// Test connection
const testConnection = async () => {
  try {
    await initDatabase();
    const result = pool.query("SELECT datetime('now') AS now");
    console.log('✓ Database connection successful:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    return false;
  }
};

module.exports = {
  getDb: () => db,
  pool,
  testConnection,
  initDatabase,
  saveDatabase,
  query: (text, params) => pool.query(text, params),
};