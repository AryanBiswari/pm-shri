const path = require('path');

function loadJwtSecret() {
  if (!process.env.JWT_SECRET) {
    // Load server/.env lazily in case this module is imported before dotenv runs in index.js
    require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  }

  const secret = (process.env.JWT_SECRET || '').trim();
  const isProd = process.env.NODE_ENV === 'production';

  if (!secret) {
    throw new Error(
      isProd
        ? 'FATAL: JWT_SECRET environment variable must be set in production.'
        : 'FATAL: JWT_SECRET environment variable is missing. Set a strong random JWT_SECRET in server/.env.'
    );
  }

  if (isProd && secret.length < 32) {
    throw new Error('FATAL: JWT_SECRET must be at least 32 characters long in production.');
  }

  return secret;
}

const JWT_SECRET = loadJwtSecret();

module.exports = {
  JWT_SECRET,
  getJwtSecret: () => JWT_SECRET,
};
