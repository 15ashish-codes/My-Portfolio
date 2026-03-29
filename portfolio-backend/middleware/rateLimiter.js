// middleware/rateLimiter.js
// ─────────────────────────────────────────────────────────────
//  Two rate-limiting profiles:
//    contactLimiter — strict, applied to POST /api/contact
//    adminLimiter   — moderate, applied to admin routes
// ─────────────────────────────────────────────────────────────
'use strict';

const rateLimit = require('express-rate-limit');

// ── Contact form limiter ───────────────────────────────────────
// Default: max 10 submissions per 15 minutes per IP.
// Configurable via .env for easy tuning in production.
const contactLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max:      parseInt(process.env.RATE_LIMIT_MAX, 10)        || 10,
  standardHeaders: true,   // Return rate-limit info in RateLimit-* headers
  legacyHeaders:   false,  // Disable X-RateLimit-* headers

  // Custom response so the frontend gets a consistent JSON shape
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error:   'Too many submissions from this IP address. Please wait a few minutes and try again.',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000),
    });
  },

  // Use the real client IP when behind a reverse proxy (Nginx, Heroku, etc.)
  // Set express app.set('trust proxy', 1) in server.js when behind one hop
  keyGenerator: (req) => req.ip,
});

// ── Admin limiter ─────────────────────────────────────────────
// More generous window; still protects from scripted scraping
const adminLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,   // 5 minutes
  max:      50,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    error: 'Too many admin requests. Please slow down.',
  },
});

module.exports = { contactLimiter, adminLimiter };
