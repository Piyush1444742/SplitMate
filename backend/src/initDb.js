import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';

const c = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
});

await c.query(`
    CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'splitmate_stage3'}\`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci
`);

await c.changeUser({
    database: process.env.DB_NAME || 'splitmate_stage3'
});

const sql = await fs.readFile(
    new URL('../../database/schema.sql', import.meta.url),
    'utf8'
);

for (
    const s of sql
        .split(';')
        .map(x => x.trim())
        .filter(Boolean)
) {
    await c.query(s);
}

await c.end();

console.log('SplitMate MySQL schema is ready.');