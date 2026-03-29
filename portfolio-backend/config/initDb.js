// config/initDb.js
// ─────────────────────────────────────────────────────────────
//  Run this script once to create the database tables.
//  Usage:  node config/initDb.js
//          npm run db:init
// ─────────────────────────────────────────────────────────────
'use strict';

require('dotenv').config();
const sequelize = require('./database');
const ContactMessage = require('../models/ContactMessage');

// ── Raw SQL for reference (this is what Sequelize will generate) ──────────────
//
//  CREATE TABLE IF NOT EXISTS contact_messages (
//    id         SERIAL PRIMARY KEY,
//    name       VARCHAR(255)  NOT NULL,
//    email      VARCHAR(255)  NOT NULL,
//    subject    VARCHAR(255),
//    message    TEXT          NOT NULL,
//    ip_address VARCHAR(45),
//    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
//  );
//
//  CREATE INDEX IF NOT EXISTS idx_contact_messages_email
//    ON contact_messages (email);
//
//  CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
//    ON contact_messages (created_at DESC);
// ─────────────────────────────────────────────────────────────────────────────

async function initDatabase() {
  try {
    console.log('\n🔌  Connecting to PostgreSQL…');
    await sequelize.authenticate();
    console.log('✅  Connection established.\n');

    console.log('🛠   Syncing models (alter: true — safe for development)…');
    // alter:true adds missing columns without dropping existing data.
    // For production migrations use Sequelize CLI or a dedicated migration tool.
    await sequelize.sync({ alter: true });

    console.log('✅  Table "contact_messages" is ready.\n');

    // Verify the table exists by running a raw COUNT query
    const [rows] = await sequelize.query(
      "SELECT COUNT(*) AS total FROM contact_messages;"
    );
    console.log(`📊  Existing messages in table: ${rows[0].total}`);
    console.log('\n🚀  Database initialisation complete!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌  Database initialisation failed:\n', err.message);
    console.error('\nMake sure:\n  1. PostgreSQL is running\n  2. Your .env credentials are correct\n  3. The database "' + process.env.DB_NAME + '" exists\n');
    process.exit(1);
  }
}

initDatabase();
