const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const pool = require('../db/pool');
const { verifyToken, hydrateUserPermissions } = require('../middleware/auth');
const { JWT_SECRET } = require('../config/jwt');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again after 15 minutes.' },
});

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { rows } = await pool.query(
      `SELECT id, name, email, password_hash, role, subject, is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active
       FROM users
       WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );

    if (rows.length === 0 || !rows[0].active) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account.' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    const safeUser = hydrateUserPermissions({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      subject: user.subject,
      is_epatrika_editor: user.is_epatrika_editor,
      is_staff_editor: user.is_staff_editor,
      is_magazine_editor: user.is_magazine_editor,
      admin_permissions: user.admin_permissions,
    });

    return res.json({
      token,
      user: safeUser,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
});

router.get('/me', verifyToken, (req, res) => {
  return res.json({ user: req.user });
});

module.exports = router;
