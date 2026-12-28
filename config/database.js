const mysql = require('mysql2/promise');

const host = process.env.DB_HOST || 'localhost';
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(host);

// A pool keeps several connections open and reuses them between requests
const pool = mysql.createPool({
  host,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mini_ecommerce',
  // MySQL 8 password login needs this without TLS; only safe on the same machine
  allowPublicKeyRetrieval: isLocal,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true // return DECIMAL (price) as a number, not a string
});

module.exports = pool;
