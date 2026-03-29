// routes/contact.js
// ─────────────────────────────────────────────────────────────
//  All /api/contact routes.
//  Public route:   POST   /
//  Admin routes:   GET    /messages
//                  GET    /messages/:id
//                  DELETE /messages/:id
// ─────────────────────────────────────────────────────────────
'use strict';

const express  = require('express');
const router   = express.Router();

const { submitMessage, getMessages, deleteMessage, getMessage } =
  require('../controllers/contactController');

const { contactLimiter, adminLimiter } =
  require('../middleware/rateLimiter');

const { contactValidationRules, paginationRules, validate } =
  require('../middleware/validators');

const adminAuth = require('../middleware/adminAuth');

// ── PUBLIC ─────────────────────────────────────────────────────

/**
 * POST /api/contact
 * Submit a new contact form message.
 *
 * Body: { name, email, subject?, message }
 *
 * Flow:  contactLimiter → validation rules → validate() → controller
 */
router.post(
  '/',
  contactLimiter,
  contactValidationRules,
  validate,
  submitMessage
);

// ── ADMIN ──────────────────────────────────────────────────────
// All admin routes require:  Authorization: Bearer <ADMIN_SECRET_KEY>

/**
 * GET /api/contact/messages?page=1&limit=20
 * Paginated list of all messages, newest first.
 */
router.get(
  '/messages',
  adminLimiter,
  adminAuth,
  paginationRules,
  validate,
  getMessages
);

/**
 * GET /api/contact/messages/:id
 * Retrieve a single message by ID.
 */
router.get(
  '/messages/:id',
  adminLimiter,
  adminAuth,
  getMessage
);

/**
 * DELETE /api/contact/messages/:id
 * Permanently delete a message by ID.
 */
router.delete(
  '/messages/:id',
  adminLimiter,
  adminAuth,
  deleteMessage
);

module.exports = router;
