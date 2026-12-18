import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes.js';
import householdRoutes from './routes/household.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import settlementRoutes from './routes/settlement.routes.js';
import invitationRoutes from './routes/invitation.routes.js';
import notificationRoutes from './routes/notification.routes.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(value => value.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
// Route modules retain their explicit /api paths, keeping the existing API contract unchanged.
app.use('/', authRoutes);
app.use('/', householdRoutes);
app.use('/', expenseRoutes);
app.use('/', settlementRoutes);
app.use('/', invitationRoutes);
app.use('/', notificationRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'SplitMate Living API' }));
app.use((error, req, res, next) => {
  console.error(error);
  const status = error.status || (error.code === 'ER_DUP_ENTRY' ? 409 : 500);
  const message = error.status ? error.message : error.code === 'ER_DUP_ENTRY' ? 'A record with these details already exists.' : 'Internal server error.';
  res.status(status).json({ message });
});
export default app;
