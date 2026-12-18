/**
 * Centralized PostgreSQL Database Connection Pool (models/db.js)
 * Week 05 (PostgreSQL Persistence) & Week 11 (Cloud SSL Support for Render / Neon / Coolify)
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
}

const connectionString =
  process.env.DATABASE_URL ||
  `postgres://${process.env.POSTGRES_USER || 'alumni_user'}:${process.env.POSTGRES_PASSWORD || 'alumni_password'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.POSTGRES_DB || 'alumni_db'}`;

function getSslConfig() {
  if (process.env.DB_SSL === 'false') return false;
  if (process.env.DB_SSL === 'true') return { rejectUnauthorized: false };
  if (/render\.com|neon\.tech|supabase\.co|tidbcloud\.com|sslmode=require/i.test(connectionString)) {
    return { rejectUnauthorized: false };
  }
  return false;
}

const pool = new Pool({
  connectionString,
  ssl: getSslConfig(),
  max: 10,
  idleTimeoutMillis: 1000,
  connectionTimeoutMillis: 2000,
  allowExitOnIdle: true
});

pool.on('error', () => {
  // Handled gracefully at query call-sites with fallback support
});

async function checkDatabaseConnection() {
  try {
    await pool.query('SELECT 1;');
    return 'connected';
  } catch {
    return 'in-memory-fallback';
  }
}

module.exports = {
  pool,
  connectionString,
  getSslConfig,
  checkDatabaseConnection,
  query: (text, params) => pool.query(text, params)
};
