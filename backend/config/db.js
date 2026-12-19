const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * Shared MySQL connection pool for cinematch_db.
 * Supports local MySQL as well as cloud MySQL (DB_PORT, DB_SSL=true).
 */
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cinematch_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
  allowPublicKeyRetrieval: process.env.DB_SSL !== 'true'
};

if (process.env.DB_SSL === 'true') {
  poolConfig.ssl = { rejectUnauthorized: false };
}

const pool = mysql.createPool(poolConfig);

/**
 * Verifies database connectivity on server startup.
 */
async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}

module.exports = { pool, testConnection };
