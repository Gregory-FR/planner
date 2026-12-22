import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { join } from 'node:path';

// Runs from dist/database, so the migrations folder is two levels up.
const migrationsFolder = join(import.meta.dirname, '../../drizzle');
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const db = drizzle(url);
await migrate(db, { migrationsFolder });
await db.$client.end();
console.log('Database is up to date');
