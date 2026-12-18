import { Router } from 'express';

import { query, transaction } from '../config/database.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { asyncHandler as asyncRoute } from '../utils/asyncHandler.js';
import { mustOwner, getHousehold } from '../services/access.service.js';

const router = Router();

router.get('/api/households', auth, asyncRoute(async (req, res) => {
    res.json(
        await query(
            'SELECT h.id,h.name,h.created_at AS createdAt FROM households h JOIN household_memberships hm ON hm.household_id=h.id WHERE hm.user_id=? ORDER BY h.created_at DESC',
            [req.user.id]
        )
    );
}));

router.post('/api/households', auth, asyncRoute(async (req, res) => {
    const name = String(req.body.name || '').trim();

    if (!name || name.length > 100) {
        throw Object.assign(
            new Error('Household name is required (maximum 100 characters).'),
            { status: 400 }
        );
    }

    const id = await transaction(async c => {
        const [h] = await c.execute(
            'INSERT INTO households(name) VALUES(?)',
            [name]
        );

        await c.execute(
            "INSERT INTO household_memberships(user_id,household_id,role) VALUES(?,?,'OWNER')",
            [req.user.id, h.insertId]
        );

        await c.execute(
            'INSERT INTO members(name,email,household_id,app_user_id) VALUES(?,?,?,?)',
            [req.user.name, req.user.email, h.insertId, req.user.id]
        );

        return h.insertId;
    });

    const r = (
        await query(
            'SELECT id,name,created_at AS createdAt FROM households WHERE id=?',
            [id]
        )
    )[0];

    res.status(201).json(r);
}));

router.post('/api/households/:id/claim-legacy', auth, asyncRoute(async (req, res) => {
    const id = req.params.id;

    const members = await query(
        'SELECT * FROM members WHERE household_id=? AND LOWER(email)=?',
        [id, req.user.email]
    );

    if (!members.length) {
        throw Object.assign(
            new Error('Your registered email must already exist as a member of this household.'),
            { status: 400 }
        );
    }

    const links = await query(
        'SELECT id FROM household_memberships WHERE household_id=?',
        [id]
    );

    if (links.length) {
        throw Object.assign(
            new Error('This household already has an owner or members linked to accounts.'),
            { status: 400 }
        );
    }

    await transaction(async c => {
        await c.execute(
            'UPDATE members SET app_user_id=? WHERE id=?',
            [req.user.id, members[0].id]
        );

        await c.execute(
            "INSERT INTO household_memberships(user_id,household_id,role) VALUES(?,?,'OWNER')",
            [req.user.id, id]
        );
    });

    res.json({
        message: 'Legacy household claimed successfully.'
    });
}));

router.get('/api/households/:id', auth, asyncRoute(async (req, res) => {
    res.json(
        await getHousehold(req.params.id, req.user.id)
    );
}));

router.get('/api/households/:id/members', auth, asyncRoute(async (req, res) => {
    await getHousehold(req.params.id, req.user.id);

    res.json(
        await query(
            'SELECT id,name,email,household_id AS householdId FROM members WHERE household_id=? ORDER BY name',
            [req.params.id]
        )
    );
}));

router.post('/api/households/:id/members', auth, asyncRoute(async (req, res) => {
    const id = req.params.id;

    await mustOwner(id, req.user.id);

    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw Object.assign(
            new Error('Enter a valid member name and email.'),
            { status: 400 }
        );
    }

    try {
        const r = await query(
            'INSERT INTO members(name,email,household_id) VALUES(?,?,?)',
            [name, email, id]
        );

        res.status(201).json({
            id: r.insertId,
            name,
            email,
            householdId: Number(id)
        });

    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') {
            throw Object.assign(
                new Error('This email is already a member of this household.'),
                { status: 409 }
            );
        }

        throw e;
    }
}));

router.get('/api/households/:id/dashboard', auth, asyncRoute(async (req, res) => {
    const h = await getHousehold(req.params.id, req.user.id);

    const r = (
        await query(
            'SELECT COALESCE(SUM(amount),0) total,COUNT(*) expenseCount FROM expenses WHERE household_id=?',
            [h.id]
        )
    )[0];

    const m = (
        await query(
            'SELECT COUNT(*) n FROM members WHERE household_id=?',
            [h.id]
        )
    )[0];

    res.json({
        householdId: h.id,
        householdName: h.name,
        totalExpenses: r.total,
        expenseCount: r.expenseCount,
        memberCount: m.n
    });
}));

export default router;