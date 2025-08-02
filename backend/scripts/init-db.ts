import { Client } from 'pg';
import { readFile } from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function runSchema() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('Connected to database...');

    const schemaPath = path.resolve(__dirname, '../schema.sql');
    const schema = await readFile(schemaPath, { encoding: 'utf-8' });

    await client.query(schema);
    console.log('✅ Database schema created/verified successfully!');
  } catch (error) {
    console.error('❌ Error running schema:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  runSchema();
}

export default runSchema;
