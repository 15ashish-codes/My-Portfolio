-- ═══════════════════════════════════════════════════════════════
--  PORTFOLIO BACKEND — SQL SCHEMA
--  Database: PostgreSQL 14+
--  Run this manually OR let `npm run db:init` handle it via Sequelize.
-- ═══════════════════════════════════════════════════════════════

-- Step 1: Create the database (run as superuser)
CREATE DATABASE portfolio_db;

-- Step 2: Connect to the new database
\c portfolio_db;

-- ─────────────────────────────────────────────────────────────
--  contact_messages
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255)                NOT NULL,
    email       VARCHAR(255)                NOT NULL,
    subject     VARCHAR(255)                DEFAULT NULL,
    message     TEXT                        NOT NULL,
    ip_address  VARCHAR(45)                 DEFAULT NULL,
    created_at  TIMESTAMP WITH TIME ZONE    DEFAULT CURRENT_TIMESTAMP
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_contact_messages_email
    ON contact_messages (email);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
    ON contact_messages (created_at DESC);

-- ─────────────────────────────────────────────────────────────
--  Useful admin queries
-- ─────────────────────────────────────────────────────────────

-- All messages newest first
-- SELECT id, name, email, subject, LEFT(message, 80) AS preview, created_at
-- FROM contact_messages
-- ORDER BY created_at DESC;

-- Count by day
-- SELECT DATE(created_at) AS day, COUNT(*) AS total
-- FROM contact_messages
-- GROUP BY DATE(created_at)
-- ORDER BY day DESC;

-- Delete a specific message
-- DELETE FROM contact_messages WHERE id = 1;

-- Drop table (destructive!)
-- DROP TABLE IF EXISTS contact_messages;
