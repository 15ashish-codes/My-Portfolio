// controllers/contactController.js
// ─────────────────────────────────────────────────────────────
//  All database operations go through Sequelize's parameterised
//  query builder — zero risk of SQL injection.
// ─────────────────────────────────────────────────────────────
'use strict';

const { Op } = require('sequelize');
const ContactMessage = require('../models/ContactMessage');

// ── Helpers ───────────────────────────────────────────────────

/** Extract real client IP, respecting X-Forwarded-For when behind a proxy */
function getClientIP(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || req.ip || 'unknown';
}

// ─────────────────────────────────────────────────────────────
//  POST /api/contact
//  Public — Submit a new contact message
// ─────────────────────────────────────────────────────────────
async function submitMessage(req, res) {
  try {
    const { name, email, subject, message } = req.body;

    // Persist — Sequelize sends parameterised INSERT; no raw SQL concatenation
    const record = await ContactMessage.create({
      name:       name.trim(),
      email:      email.trim().toLowerCase(),
      subject:    subject ? subject.trim() : null,
      message:    message.trim(),
      ip_address: getClientIP(req),   // stored for abuse-tracking; never returned
    });

    console.log(`[CONTACT] New message #${record.id} from ${record.email}`);

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received. I will get back to you soon.',
      data: {
        id:         record.id,
        created_at: record.created_at,
      },
    });

  } catch (err) {
    // Sequelize model validation errors (belt-and-suspenders on top of express-validator)
    if (err.name === 'SequelizeValidationError') {
      return res.status(422).json({
        success: false,
        error:  'Validation failed.',
        fields: err.errors.map(e => ({ field: e.path, message: e.message })),
      });
    }

    console.error('[CONTACT] submitMessage error:', err);
    return res.status(500).json({
      success: false,
      error: 'Something went wrong on our end. Please try again shortly.',
    });
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/contact/messages
//  Admin only — Paginated list of all messages
// ─────────────────────────────────────────────────────────────
async function getMessages(req, res) {
  try {
    const page  = Math.max(parseInt(req.query.page, 10)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const offset = (page - 1) * limit;

    const { count, rows } = await ContactMessage.findAndCountAll({
      attributes: ['id', 'name', 'email', 'subject', 'message', 'created_at'],
      // ip_address intentionally excluded from admin listing
      order:  [['created_at', 'DESC']],
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      success: true,
      data: {
        messages:    rows,
        pagination: {
          total:       count,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
    });

  } catch (err) {
    console.error('[CONTACT] getMessages error:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch messages.',
    });
  }
}

// ─────────────────────────────────────────────────────────────
//  DELETE /api/contact/messages/:id
//  Admin only — Delete a single message by ID
// ─────────────────────────────────────────────────────────────
async function deleteMessage(req, res) {
  try {
    const id = parseInt(req.params.id, 10);

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, error: 'Invalid message ID.' });
    }

    const deleted = await ContactMessage.destroy({ where: { id } });

    if (deleted === 0) {
      return res.status(404).json({ success: false, error: 'Message not found.' });
    }

    return res.status(200).json({ success: true, message: `Message #${id} deleted.` });

  } catch (err) {
    console.error('[CONTACT] deleteMessage error:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete message.' });
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/contact/messages/:id
//  Admin only — Fetch a single message
// ─────────────────────────────────────────────────────────────
async function getMessage(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, error: 'Invalid message ID.' });
    }

    const record = await ContactMessage.findByPk(id, {
      attributes: ['id', 'name', 'email', 'subject', 'message', 'created_at'],
    });

    if (!record) {
      return res.status(404).json({ success: false, error: 'Message not found.' });
    }

    return res.status(200).json({ success: true, data: record });

  } catch (err) {
    console.error('[CONTACT] getMessage error:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch message.' });
  }
}

module.exports = { submitMessage, getMessages, deleteMessage, getMessage };
