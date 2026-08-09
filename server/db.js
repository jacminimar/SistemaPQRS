import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bdpqrs',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  // CODIGOUSUARIO es BIGINT(>2^53): devolverlo como string para evitar pérdida
  // de precisión en JS (Number + 1 podría colisionar con un valor existente).
  supportBigNumbers: true,
  bigNumberStrings: true,
});

export function query(sql, params) {
  return pool.execute(sql, params);
}

export async function healthCheck() {
  const [rows] = await pool.query('SELECT 1 AS ok');
  return rows;
}

export { pool };

export default pool;
