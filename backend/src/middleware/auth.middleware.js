import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required.' });
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const users = await query('SELECT id,name,email FROM app_users WHERE email=?', [payload.sub]);
    if (!users.length) return res.status(401).json({ message: 'User account not found.' });
    req.user = users[0];
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
});
