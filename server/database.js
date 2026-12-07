import mysql from 'mysql2/promise';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'shrikamal',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'shrikamal',
  charset: 'utf8mb4',
  timezone: 'Z',
  connectionLimit: 10
});

export default db;

export async function transaction(work) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function initializeDatabase(loadAccount, slides) {
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  for (const statement of schema.split(';').map((statement) => statement.trim()).filter(Boolean)) {
    await db.query(statement);
  }
  const [slideColumns] = await db.query('SHOW COLUMNS FROM hero_slides');
  if (slideColumns.find((column) => column.Field === 'id').Extra !== 'auto_increment' ||
      slideColumns.find((column) => column.Field === 'image').Type !== 'mediumtext') {
    await db.query('ALTER TABLE hero_slides MODIFY id INT UNSIGNED NOT NULL AUTO_INCREMENT, MODIFY image MEDIUMTEXT NOT NULL');
  }
  await transaction(async (connection) => {
    const [[existingAccount]] = await connection.execute('SELECT id FROM admin_profile WHERE id = 1');
    if (!existingAccount) {
      const { name, email, image, password } = loadAccount();
      await connection.execute(
        'INSERT INTO admin_profile (id, name, email, image, password_salt, password_hash) VALUES (1, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE id = id',
        [name, email, image, password.salt, password.hash]
      );
    }
    for (const { id, title, highlight, subtitle, image } of slides) {
      await connection.execute(
        'INSERT INTO hero_slides (id, title, highlight, subtitle, image) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE id = id',
        [id, title, highlight, subtitle, image]
      );
    }
  });
}

export async function getAccount(connection = db, lock = false) {
  const [[row]] = await connection.execute(
    'SELECT name, email, image, password_salt, password_hash FROM admin_profile WHERE id = 1' + (lock ? ' FOR UPDATE' : '')
  );
  return { name: row.name, email: row.email, image: row.image, password: { salt: row.password_salt, hash: row.password_hash } };
}
