const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

/**
 * Seeds default admin and standard user accounts ONLY when the users table is empty.
 * Never modifies existing user records.
 */
async function ensureDefaultUsers() {
  const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM users');
  if (cnt > 0) return;

  const adminHash = await bcrypt.hash('Admin@123', 10);
  const userHash = await bcrypt.hash('User@123', 10);

  await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?), (?, ?, ?, ?)',
    [
      'CineMatch Admin', 'admin@cinematch.local', adminHash, 'admin',
      'Demo Cinephile', 'user@cinematch.local', userHash, 'user'
    ]
  );
  console.log('Seeded default accounts in empty users table (admin@cinematch.local / user@cinematch.local).');
}

module.exports = { ensureDefaultUsers };
