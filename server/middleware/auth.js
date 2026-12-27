const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const { JWT_SECRET } = require('../config/jwt');

/**
 * Verifies Bearer JWT token and attaches active user record to req.user.
 */
async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token required.' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { rows } = await pool.query(
      'SELECT id, name, email, role, subject, is_epatrika_editor, is_staff_editor, is_magazine_editor, active FROM users WHERE id = $1',
      [decoded.id]
    );
    if (rows.length === 0 || !rows[0].active) {
      return res.status(401).json({ error: 'Account is inactive or not found.' });
    }
    req.user = rows[0];
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

/**
 * Allows System Admin only (full control over users and system).
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access restricted to System Admin.' });
  }
  return next();
}

/**
 * Allows Admin, Principal, or Vice Principal.
 */
function requirePrincipalOrVP(req, res, next) {
  if (!req.user || !['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access restricted to Admin, Principal, or Vice Principal.' });
  }
  return next();
}

/**
 * Allows any authenticated school staff (Admin, Principal, Vice Principal, Teacher, Computer Operator).
 */
function requireStaff(req, res, next) {
  if (!req.user || !['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Staff access required.' });
  }
  return next();
}

/**
 * Allows Admin, Principal, Vice Principal, or Teachers designated as E-Patrika editors.
 */
function requireEpatrikaEditor(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const isAllowed =
    ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role) || req.user.is_epatrika_editor;
  if (!isAllowed) {
    return res.status(403).json({ error: 'E-Patrika editor permission required.' });
  }
  return next();
}

/**
 * Allows Admin, Principal, Vice Principal, Computer Operator, or ICT/Computer Science Teachers.
 */
function requireIctAccess(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const isIctTeacher = /ict|computer/i.test(req.user.subject || '');
  const isAllowed =
    ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'COMPUTER_OPERATOR'].includes(req.user.role) || isIctTeacher;
  if (!isAllowed) {
    return res
      .status(403)
      .json({ error: 'Access restricted to Admin, Principal, Vice Principal, Computer Operator, or ICT Teacher.' });
  }
  return next();
}

/**
 * Allows Admin or any faculty/staff granted Staff Directory editor permission.
 */
function requireStaffEditor(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const isAllowed = req.user.role === 'ADMIN' || Boolean(req.user.is_staff_editor);
  if (!isAllowed) {
    return res.status(403).json({ error: 'Staff Directory editor permission required.' });
  }
  return next();
}

/**
 * Allows Admin or any faculty/staff granted Digital Magazine editor permission.
 */
function requireMagazineEditor(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const isAllowed = req.user.role === 'ADMIN' || Boolean(req.user.is_magazine_editor);
  if (!isAllowed) {
    return res.status(403).json({ error: 'Digital Magazine editor permission required.' });
  }
  return next();
}

module.exports = {
  verifyToken,
  requireAdmin,
  requirePrincipalOrVP,
  requireStaff,
  requireEpatrikaEditor,
  requireIctAccess,
  requireStaffEditor,
  requireMagazineEditor,
};
