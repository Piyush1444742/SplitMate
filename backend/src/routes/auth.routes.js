import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

import { query, transaction } from '../config/database.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { asyncHandler as asyncRoute } from '../utils/asyncHandler.js';
import { sendMail } from '../services/email.service.js';

const router = Router();

const tokenFor = email =>
    jwt.sign(
        { sub: email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '60m' }
    );

router.post('/api/auth/register', asyncRoute(async (req, res) => {
    let { name, email, password } = req.body;

    name = String(name || '').trim();
    email = String(email || '').trim().toLowerCase();

    if (
        !name ||
        name.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !password ||
        password.length < 8 ||
        password.length > 72
    ) {
        throw Object.assign(
            new Error('Enter a valid name, email and a password of 8 to 72 characters.'),
            { status: 400 }
        );
    }

    if ((await query('SELECT id FROM app_users WHERE email=?', [email])).length) {
        throw Object.assign(
            new Error('An account with this email already exists.'),
            { status: 409 }
        );
    }

    const old = (
        await query(
            'SELECT last_sent_at FROM pending_registrations WHERE email=?',
            [email]
        )
    )[0];

    if (old && Date.now() - new Date(old.last_sent_at).getTime() < 60000) {
        throw Object.assign(
            new Error('Please wait 60 seconds before requesting another OTP.'),
            { status: 429 }
        );
    }

    const otp = String(crypto.randomInt(0, 1000000)).padStart(6, '0');

    await query(
        `INSERT INTO pending_registrations
        (email, name, password_hash, otp_hash, expires_at, last_sent_at, attempts)
        VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), NOW(), 0)
        ON DUPLICATE KEY UPDATE
        name=VALUES(name),
        password_hash=VALUES(password_hash),
        otp_hash=VALUES(otp_hash),
        expires_at=VALUES(expires_at),
        last_sent_at=NOW(),
        attempts=0`,
        [
            email,
            name,
            await bcrypt.hash(password, 12),
            await bcrypt.hash(otp, 10)
        ]
    );

    try {
        await sendMail(
            email,
            'Your SplitMate verification code',
            `Your SplitMate OTP is: ${otp}\nIt expires in 10 minutes. Do not share this code.`
        );
    } catch (e) {
        await query(
            'DELETE FROM pending_registrations WHERE email=?',
            [email]
        );

        throw Object.assign(
            new Error('Could not send the verification email. Check SMTP configuration.'),
            { status: 503 }
        );
    }

    res.status(202).json({
        message: 'OTP sent. Check your email; the code expires in 10 minutes.'
    });
}));

router.post('/api/auth/verify-otp', asyncRoute(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '');

    const p = (
        await query(
            'SELECT * FROM pending_registrations WHERE email=?',
            [email]
        )
    )[0];

    if (!p) {
        throw Object.assign(
            new Error('No pending registration found. Register again.'),
            { status: 400 }
        );
    }

    if (new Date(p.expires_at) < new Date() || p.attempts >= 5) {
        await query(
            'DELETE FROM pending_registrations WHERE email=?',
            [email]
        );

        throw Object.assign(
            new Error('OTP expired or too many incorrect attempts. Please register again.'),
            { status: 400 }
        );
    }

    if (!(await bcrypt.compare(otp, p.otp_hash))) {
        await query(
            'UPDATE pending_registrations SET attempts=attempts+1 WHERE email=?',
            [email]
        );

        throw Object.assign(
            new Error('Invalid OTP.'),
            { status: 400 }
        );
    }

    const result = await query(
        'INSERT INTO app_users(name,email,password_hash) VALUES(?,?,?)',
        [p.name, email, p.password_hash]
    );

    await query(
        'DELETE FROM pending_registrations WHERE email=?',
        [email]
    );

    res.json({
        token: tokenFor(email),
        user: {
            id: result.insertId,
            name: p.name,
            email
        }
    });
}));

router.post('/api/auth/login', asyncRoute(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const u = (
        await query(
            'SELECT * FROM app_users WHERE email=?',
            [email]
        )
    )[0];

    if (!u || !(await bcrypt.compare(password, u.password_hash))) {
        throw Object.assign(
            new Error('Invalid email or password.'),
            { status: 401 }
        );
    }

    res.json({
        token: tokenFor(email),
        user: {
            id: u.id,
            name: u.name,
            email: u.email
        }
    });
}));

router.get('/api/auth/me', auth, (req, res) => res.json(req.user));

export default router;