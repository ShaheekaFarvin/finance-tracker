const mysql = require('mysql2/promise');
require('dotenv').config();

// Connection pool: reuses connections, faster than opening one per request
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // DB_SSL=true turns TLS on. Railway's TCP proxy uses a certificate that is not
  // in Node's CA list, so DB_SSL_REJECT_UNAUTHORIZED=false is the usual setting there.
  ssl: process.env.DB_SSL === 'true'
    ? { minVersion: 'TLSv1.2', rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
    : undefined,
  connectTimeout: 15000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,     // DATE comes back as 'YYYY-MM-DD' (no timezone shift)
  decimalNumbers: true,  // DECIMAL comes back as number, not string
});

// Logs a clear message at startup if the database cannot be reached (never logs credentials)
pool.checkConnection = async () => {
  const missing = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'].filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`Database not configured. Missing env vars: ${missing.join(', ')}`);
    return false;
  }
  try {
    await pool.query('SELECT 1');
    console.log(`Database connected (${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME})`);
    return true;
  } catch (err) {
    console.error(`Database connection failed: ${err.code || ''} ${err.message}`);
    return false;
  }
};

module.exports = pool;