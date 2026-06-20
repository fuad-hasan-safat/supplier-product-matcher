import { Pool } from 'pg';
import 'dotenv/config';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function setupDB(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('CREATE EXTENSION IF NOT EXISTS vector');

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id serial PRIMARY KEY,
        name text NOT NULL,
        description text NOT NULL,
        category text NOT NULL,
        embedding vector(768)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS products_embedding_idx
      ON products USING ivfflat (embedding vector_cosine_ops)
      WITH (lists = 100)
    `);

    console.log('Database setup complete.');
  } finally {
    client.release();
  }
}

export default pool;

if (require.main === module) {
  setupDB().then(() => pool.end());
}
