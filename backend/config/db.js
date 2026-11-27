const mysql = require('mysql2/promise');
require('dotenv').config();

// Connection pool: reuses connections, faster than opening one per request
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,     // DATE comes back as 'YYYY-MM-DD' (no timezone shift)
  decimalNumbers: true,  // DECIMAL comes back as number, not string
});

module.exports = pool;