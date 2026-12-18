import 'dotenv/config';
import app from './app.js';
import { pool } from './config/database.js';

const PORT = Number(process.env.PORT || 8080);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.warn('WARNING: set JWT_SECRET to a random value of at least 32 characters.');
}

const server = app.listen(PORT, () => console.log(`SplitMate Living API listening on port ${PORT}`));

const shutdown = async (signal) => {
  console.log(`${signal} received. Closing server...`);
  server.close(async () => { await pool.end(); process.exit(0); });
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
