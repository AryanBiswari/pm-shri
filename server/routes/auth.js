const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'pmshri_dabra_23040120104_secret';

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash, role, subject, is_epatrika_editor, is_staff_editor, active FROM users WHERE LOWER(email) = LOWER($1)',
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

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        subject: user.subject,
        is_epatrika_editor: user.is_epatrika_editor,
        is_staff_editor: user.is_staff_editor,
      },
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
