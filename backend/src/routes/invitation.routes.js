import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

import { query, transaction } from '../config/database.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { asyncHandler as asyncRoute } from '../utils/asyncHandler.js';
import { mustOwner } from '../services/access.service.js';
import { sendMail } from '../services/email.service.js';

const router = Router();

router.post('/api/invitations/households/:householdId', auth, asyncRoute(async (req, res) => {
    const hid = req.params.householdId;

    await mustOwner(hid, req.user.id);

    const email = String(req.body.email || '').trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw Object.assign(
            new Error('Enter a valid invitation email.'),
            { status: 400 }
        );
    }

    if (
        (await query(
            'SELECT id FROM household_memberships WHERE household_id=? AND user_id=(SELECT id FROM app_users WHERE email=?)',
            [hid, email]
        )).length
    ) {
        throw Object.assign(
            new Error('This user already belongs to the household.'),
            { status: 409 }
        );
    }

    if (
        (await query(
            "SELECT id FROM household_invitations WHERE household_id=? AND invitee_email=? AND status='PENDING'",
            [hid, email]
        )).length
    ) {
        throw Object.assign(
            new Error('A pending invitation already exists for this email.'),
            { status: 409 }
        );
    }

    const h = (
        await query(
            'SELECT name FROM households WHERE id=?',
            [hid]
        )
    )[0];

    const token = crypto.randomBytes(32).toString('base64url');

    const r = await query(
        "INSERT INTO household_invitations(household_id,invited_by_user_id,invitee_email,token,expires_at) VALUES(?,?,?,?,DATE_ADD(NOW(),INTERVAL 7 DAY))",
        [hid, req.user.id, email, token]
    );

    try {
        await sendMail(
            email,
            `Invitation to join ${h.name} on SplitMate`,
            `You have been invited to join household '${h.name}' on SplitMate Living. Sign in or register with this email, then enter this invitation token in the app:\n\n${token}\n\nThis invitation expires in 7 days.`
        );
    } catch {
        await query(
            'DELETE FROM household_invitations WHERE id=?',
            [r.insertId]
        );

        throw Object.assign(
            new Error('Invitation email could not be sent. Check SMTP settings.'),
            { status: 503 }
        );
    }

    res.status(201).json({
        message: 'Invitation sent. It expires in 7 days.'
    });
}));

router.get('/api/invitations/mine', auth, asyncRoute(async (req, res) => {
    res.json(
        await query(
            "SELECT i.id,i.household_id householdId,h.name householdName,i.token,i.expires_at expiresAt FROM household_invitations i JOIN households h ON h.id=i.household_id WHERE LOWER(i.invitee_email)=? AND i.status='PENDING' ORDER BY i.created_at DESC",
            [req.user.email]
        )
    );
}));

async function invitationAction(req, res, accept) {
    const token = String(req.body.token || '');

    const inv = (
        await query(
            'SELECT * FROM household_invitations WHERE token=?',
            [token]
        )
    )[0];

    if (!inv) {
        throw Object.assign(
            new Error('Invitation token was not found.'),
            { status: 404 }
        );
    }

    if (inv.invitee_email.toLowerCase() !== req.user.email.toLowerCase()) {
        throw Object.assign(
            new Error('Sign in using the email address that received this invitation.'),
            { status: 403 }
        );
    }

    if (inv.status !== 'PENDING') {
        throw Object.assign(
            new Error('This invitation is no longer pending.'),
            { status: 400 }
        );
    }

    if (new Date(inv.expires_at) < new Date()) {
        await query(
            "UPDATE household_invitations SET status='EXPIRED' WHERE id=?",
            [inv.id]
        );

        throw Object.assign(
            new Error('This invitation has expired.'),
            { status: 400 }
        );
    }

    if (accept) {
        await transaction(async c => {
            await c.execute(
                "INSERT IGNORE INTO household_memberships(user_id,household_id,role) VALUES(?,?,'MEMBER')",
                [req.user.id, inv.household_id]
            );

            const existing = await c.execute(
                'SELECT id FROM members WHERE household_id=? AND LOWER(email)=?',
                [inv.household_id, req.user.email]
            );

            if (existing[0].length) {
                await c.execute(
                    'UPDATE members SET app_user_id=? WHERE id=?',
                    [req.user.id, existing[0][0].id]
                );
            } else {
                await c.execute(
                    'INSERT INTO members(name,email,household_id,app_user_id) VALUES(?,?,?,?)',
                    [
                        req.user.name,
                        req.user.email,
                        inv.household_id,
                        req.user.id
                    ]
                );
            }

            await c.execute(
                "UPDATE household_invitations SET status='ACCEPTED' WHERE id=?",
                [inv.id]
            );
        });

        const h = (
            await query(
                'SELECT name FROM households WHERE id=?',
                [inv.household_id]
            )
        )[0];

        res.json({
            message: 'Invitation accepted.',
            householdId: inv.household_id,
            householdName: h.name
        });

    } else {
        await query(
            "UPDATE household_invitations SET status='REJECTED' WHERE id=?",
            [inv.id]
        );

        res.json({
            message: 'Invitation rejected.'
        });
    }
}

router.post(
    '/api/invitations/accept',
    auth,
    asyncRoute((req, res) => invitationAction(req, res, true))
);

router.post(
    '/api/invitations/reject',
    auth,
    asyncRoute((req, res) => invitationAction(req, res, false))
);

export default router;