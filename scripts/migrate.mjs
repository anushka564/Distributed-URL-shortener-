import { readFile } from "node:fs/promises";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL in .env before running the migration.");
  process.exit(1);
}

const sql = await readFile(new URL("../db/migrations/001_create_links.sql", import.meta.url), "utf8");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  await pool.query(sql);
  console.log("Database is ready.");
} finally {
  await pool.end();
}
