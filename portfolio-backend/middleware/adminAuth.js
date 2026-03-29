// middleware/adminAuth.js
// ─────────────────────────────────────────────────────────────
//  Simple secret-key guard for admin-only endpoints.
//  Pass the key as:  Authorization: Bearer <ADMIN_SECRET_KEY>
//  In production you'd replace this with JWT or OAuth.
// ─────────────────────────────────────────────────────────────
'use strict';

function adminAuth(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token || token !== process.env.ADMIN_SECRET_KEY) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized. Provide a valid admin key.',
    });
  }
  next();
}

module.exports = adminAuth;
