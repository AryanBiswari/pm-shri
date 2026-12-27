const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Fail fast on startup if JWT_SECRET is missing or weak in production
require('./config/jwt');

const pool = require('./db/pool');
const { ensureSchema } = require('./db/ensureSchema');
const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const seoRoutes = require('./routes/seo');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static serving for compressed images and PDF documents
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      school: 'PM SHRI Govt. Girls H.S. School, Dabra (MP)',
      udise: '23040120104',
      database: 'connected',
    });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

// SEO routes: /robots.txt and dynamic /sitemap.xml
app.use('/', seoRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

ensureSchema().catch((err) => {
  console.error('Schema migration warning:', err.message);
});

app.listen(PORT, () => {
  console.log(`PM SHRI GGHS Dabra server running on port ${PORT}`);
});
