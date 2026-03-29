// middleware/validators.js
// ─────────────────────────────────────────────────────────────
//  express-validator chains for all incoming request bodies.
//  Every field is trimmed and escaped before it ever touches
//  the database layer — defence-in-depth on top of Sequelize's
//  parameterised queries.
// ─────────────────────────────────────────────────────────────
'use strict';

const { body, query, validationResult } = require('express-validator');

// ── Field validation rules ─────────────────────────────────────
const contactValidationRules = [
  body('name')
    .trim()
    .escape()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters.'),

  body('email')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email cannot exceed 255 characters.'),

  body('subject')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .escape()
    .isLength({ max: 255 })
    .withMessage('Subject cannot exceed 255 characters.'),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required.')
    .isLength({ min: 10, max: 10000 })
    .withMessage('Message must be between 10 and 10,000 characters.'),
];

// ── Admin query rules (pagination) ────────────────────────────
const paginationRules = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.')
    .toInt(),
];

// ── Middleware that reads validation results ───────────────────
// Returns a structured 422 response if any rule failed.
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      error:   'Validation failed. Please check your input.',
      fields:  errors.array().map(e => ({
        field:   e.path,
        message: e.msg,
      })),
    });
  }
  next();
}

module.exports = { contactValidationRules, paginationRules, validate };
