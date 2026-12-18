/**
 * Safe Production Bootstrapper — scripts/bootstrap.js
 * Week 11: Cloud Deployment (Render.com / Coolify / Docker)
 *
 * 1. Applies any pending SQL migrations idempotently (`migrations/001..004`).
 * 2. Seeds initial records ONLY IF the `users` table is empty (so redeployments
 *    and container restarts NEVER wipe live production user data).
 */

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const runMigrations = require('./migrate');
const seedDatabase = require('./seed');
const { connectionString, getSslConfig } = require('../models/db');

const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
}

async function bootstrap() {
  console.log('[BOOTSTRAP] Running idempotent production bootstrap...');
  await runMigrations();

  const client = new Client({
    connectionString,
    ssl: getSslConfig(),
    connectionTimeoutMillis: 4000
  });

  try {
    await client.connect();
    const res = await client.query('SELECT COUNT(*)::int AS count FROM users;');
    const userCount = res.rows[0] ? res.rows[0].count : 0;

    if (userCount === 0) {
      console.log('[BOOTSTRAP] Empty users table detected -> running initial seed...');
      await client.end();
      await seedDatabase();
      return;
    }

    console.log(`[BOOTSTRAP] Existing production data detected (${userCount} users) -> skipping destructive seed.`);
  } catch (err) {
    console.warn(`[BOOTSTRAP] PostgreSQL unavailable (${err.message}). Application will boot with resilient in-memory fallback.`);
  } finally {
    try {
      await client.end();
    } catch {
      // Ignore
    }
  }
}

if (require.main === module) {
  bootstrap();
}

module.exports = bootstrap;
