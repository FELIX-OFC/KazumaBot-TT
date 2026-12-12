import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbPath = './data/bot.db';
const dataDir = path.dirname(dbPath);

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    jid TEXT PRIMARY KEY,
    coins INTEGER DEFAULT 0,
    last_seen INTEGER
  )
`);

export function getUser(jid) {
  return db.prepare('SELECT * FROM users WHERE jid = ?').get(jid);
}

export function addCoins(jid, amount) {
  const stmt = db.prepare(`
    INSERT INTO users (jid, coins, last_seen) VALUES (?, ?, ?)
    ON CONFLICT(jid) DO UPDATE SET
      coins = coins + excluded.coins,
      last_seen = excluded.last_seen
  `);
  return stmt.run(jid, amount, Date.now());
}

export function updateLastSeen(jid) {
  const stmt = db.prepare(`
    INSERT INTO users (jid, coins, last_seen) VALUES (?, 0, ?)
    ON CONFLICT(jid) DO UPDATE SET
      last_seen = excluded.last_seen
  `);
  return stmt.run(jid, Date.now());
}

export { db };
