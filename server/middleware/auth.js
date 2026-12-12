const jwt = require('jsonwebtoken');
const pool = require('../db/pool');

const JWT_SECRET = process.env.JWT_SECRET || 'pmshri_dabra_23040120104_secret';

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
      'SELECT id, name, email, role, subject, is_epatrika_editor, active FROM users WHERE id = $1',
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
 * Allows Principal or Vice Principal only.
 */
function requirePrincipalOrVP(req, res, next) {
  if (!req.user || !['PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access restricted to Principal or Vice Principal.' });
  }
  return next();
}

/**
 * Allows any authenticated school staff (Principal, Vice Principal, Teacher).
 */
function requireStaff(req, res, next) {
  if (!req.user || !['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Staff access required.' });
  }
  return next();
}

/**
 * Allows Principal, Vice Principal, or Teachers designated as E-Patrika editors.
 */
function requireEpatrikaEditor(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const isAllowed =
    ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role) || req.user.is_epatrika_editor;
  if (!isAllowed) {
    return res.status(403).json({ error: 'E-Patrika editor permission required.' });
  }
  return next();
}

module.exports = {
  verifyToken,
  requirePrincipalOrVP,
  requireStaff,
  requireEpatrikaEditor,
};
