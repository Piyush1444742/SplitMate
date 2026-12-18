import { Router } from 'express';

import { query } from '../config/database.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { asyncHandler as asyncRoute } from '../utils/asyncHandler.js';
import { getHousehold, memberInHousehold } from '../services/access.service.js';

const router = Router();

const round2 = n =>
    Math.round((Number(n) + Number.EPSILON) * 100) / 100;

router.get('/api/households/:id/balances', auth, asyncRoute(async (req, res) => {
    const hid = req.params.id;

    await getHousehold(hid, req.user.id);

    const members = await query(
        'SELECT id,name FROM members WHERE household_id=? ORDER BY name',
        [hid]
    );

    const [paid, owed, outgoing, incoming] = await Promise.all([
        query(
            'SELECT paid_by_member_id id,SUM(amount) v FROM expenses WHERE household_id=? GROUP BY paid_by_member_id',
            [hid]
        ),

        query(
            'SELECT es.member_id id,SUM(es.amount_owed) v FROM expense_shares es JOIN expenses e ON e.id=es.expense_id WHERE e.household_id=? GROUP BY es.member_id',
            [hid]
        ),

        query(
            'SELECT from_member_id id,SUM(amount) v FROM settlements WHERE household_id=? GROUP BY from_member_id',
            [hid]
        ),

        query(
            'SELECT to_member_id id,SUM(amount) v FROM settlements WHERE household_id=? GROUP BY to_member_id',
            [hid]
        )
    ]);

    const map = rows =>
        Object.fromEntries(rows.map(x => [x.id, Number(x.v)]));

    const p = map(paid);
    const o = map(owed);
    const so = map(outgoing);
    const si = map(incoming);

    res.json(
        members.map(m => {
            const a = p[m.id] || 0;
            const b = o[m.id] || 0;
            const c = so[m.id] || 0;
            const d = si[m.id] || 0;

            return {
                memberId: m.id,
                name: m.name,
                paid: round2(a),
                share: round2(b),
                settledOut: round2(c),
                settledIn: round2(d),
                netBalance: round2(a - b + c - d)
            };
        })
    );
}));

router.get('/api/settlements/household/:id', auth, asyncRoute(async (req, res) => {
    await getHousehold(req.params.id, req.user.id);

    res.json(
        await query(
            'SELECT s.id,s.household_id householdId,s.from_member_id fromMemberId,f.name fromMemberName,s.to_member_id toMemberId,t.name toMemberName,s.amount,s.settled_at settledAt,s.note FROM settlements s JOIN members f ON f.id=s.from_member_id JOIN members t ON t.id=s.to_member_id WHERE s.household_id=? ORDER BY s.settled_at DESC',
            [req.params.id]
        )
    );
}));

router.post('/api/settlements', auth, asyncRoute(async (req, res) => {
    const b = req.body;

    await getHousehold(b.householdId, req.user.id);

    await memberInHousehold(b.fromMemberId, b.householdId);
    await memberInHousehold(b.toMemberId, b.householdId);

    if (
        Number(b.fromMemberId) === Number(b.toMemberId) ||
        Number(b.amount) <= 0
    ) {
        throw Object.assign(
            new Error('Enter a positive amount and two different members.'),
            { status: 400 }
        );
    }

    const r = await query(
        'INSERT INTO settlements(household_id,from_member_id,to_member_id,amount,note) VALUES(?,?,?,?,?)',
        [
            b.householdId,
            b.fromMemberId,
            b.toMemberId,
            round2(b.amount),
            b.note || null
        ]
    );

    const out = (
        await query(
            'SELECT s.id,s.household_id householdId,s.from_member_id fromMemberId,f.name fromMemberName,s.to_member_id toMemberId,t.name toMemberName,s.amount,s.settled_at settledAt,s.note FROM settlements s JOIN members f ON f.id=s.from_member_id JOIN members t ON t.id=s.to_member_id WHERE s.id=?',
            [r.insertId]
        )
    )[0];

    res.status(201).json(out);
}));

export default router;