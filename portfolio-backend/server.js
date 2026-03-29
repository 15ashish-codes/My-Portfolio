// server.js
// ─────────────────────────────────────────────────────────────
//  Portfolio Backend — Express + PostgreSQL (Sequelize)
//  Entry point: boots the server and connects to the database.
// ─────────────────────────────────────────────────────────────
'use strict';

require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const sequelize  = require('./config/database');
const contactRouter = require('./routes/contact');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Trust reverse-proxy headers (Heroku, Railway, Render, etc.) ──
// Set to 1 if there is exactly one proxy in front of this server.
// Comment out if running directly without a proxy.
app.set('trust proxy', 1);

// ── Security headers (Helmet) ──────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ── CORS ───────────────────────────────────────────────────────
// Read allowed origins from .env (comma-separated list)
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS policy: origin "${origin}" is not allowed.`));
  },
  methods:     ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ── Body parsers ───────────────────────────────────────────────
app.use(express.json({ limit: '16kb' }));   // Reject oversized payloads
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

// ── Health check ───────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status:    'ok',
    timestamp: new Date().toISOString(),
    uptime:    Math.round(process.uptime()),
  });
});

// ── API routes ─────────────────────────────────────────────────
app.use('/api/contact', contactRouter);

// ── 404 handler ────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found.` });
});

// ── Global error handler ───────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // CORS errors
  if (err.message && err.message.startsWith('CORS policy')) {
    return res.status(403).json({ success: false, error: err.message });
  }
  console.error('[ERROR]', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// ── Bootstrap ─────────────────────────────────────────────────
async function startServer() {
  try {
    // Test DB connection before accepting traffic
    await sequelize.authenticate();
    console.log('✅  PostgreSQL connected.\n');

    // Sync models — safe for development; use migrations for production
    await sequelize.sync({ alter: process.env.NODE_ENV !== 'production' });
    console.log('✅  Models synced.\n');

    app.listen(PORT, () => {
      console.log(`🚀  Server running on http://localhost:${PORT}`);
      console.log(`📋  Health:   GET  http://localhost:${PORT}/health`);
      console.log(`📬  Contact:  POST http://localhost:${PORT}/api/contact`);
      console.log(`🔐  Admin:    GET  http://localhost:${PORT}/api/contact/messages\n`);
    });

  } catch (err) {
    console.error('❌  Failed to start server:\n', err.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;  // exported for testing
