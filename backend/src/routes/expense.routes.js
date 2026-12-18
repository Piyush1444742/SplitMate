import { Router } from 'express';

import { query, transaction } from '../config/database.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { asyncHandler as asyncRoute } from '../utils/asyncHandler.js';
import { getHousehold, memberInHousehold } from '../services/access.service.js';

const router = Router();

const round2 = n =>
    Math.round((Number(n) + Number.EPSILON) * 100) / 100;

async function expenseView(id) {
    const e = (
        await query(
            'SELECT e.*,m.name paid_by_name FROM expenses e JOIN members m ON m.id=e.paid_by_member_id WHERE e.id=?',
            [id]
        )
    )[0];

    if (!e) return null;

    const shares = await query(
        'SELECT member_id memberId,amount_owed amountOwed FROM expense_shares WHERE expense_id=? ORDER BY id',
        [id]
    );

    let used = 0;

    const mapped = shares.map((s, i) => {
        let percentage = null;

        if (e.split_type === 'PERCENTAGE') {
            percentage = i === shares.length - 1
                ? round2(100 - used)
                : round2(s.amountOwed / e.amount * 100);

            used += percentage;
        }

        return {
            memberId: s.memberId,
            amount: s.amountOwed,
            percentage
        };
    });

    return {
        id: e.id,
        description: e.description,
        amount: e.amount,
        category: e.category,
        expenseDate: e.expense_date,
        householdId: e.household_id,
        paidByMemberId: e.paid_by_member_id,
        paidByName: e.paid_by_name,
        splitType: e.split_type,
        shares: mapped
    };
}

async function saveShares(conn, expenseId, hid, total, splitType, shares) {
    const members = await query(
        'SELECT id FROM members WHERE household_id=? ORDER BY name',
        [hid]
    );

    if (!members.length) {
        throw Object.assign(
            new Error('Add at least one member before recording an expense.'),
            { status: 400 }
        );
    }

    const allowed = new Set(members.map(x => Number(x.id)));
    const type = splitType || 'EQUAL';

    if (!['EQUAL', 'UNEQUAL', 'PERCENTAGE'].includes(type)) {
        throw Object.assign(
            new Error('Invalid split type.'),
            { status: 400 }
        );
    }

    let out = [];

    if (type === 'EQUAL') {
        const selected = shares?.length
            ? shares.map(s => Number(s.memberId))
            : members.map(m => Number(m.id));

        if (
            selected.some(id => !allowed.has(id)) ||
            new Set(selected).size !== selected.length ||
            !selected.length
        ) {
            throw Object.assign(
                new Error('Select valid household members for the split.'),
                { status: 400 }
            );
        }

        const base = Math.floor(total * 100 / selected.length) / 100;
        let assigned = 0;

        out = selected.map((id, i) => {
            const a = i === selected.length - 1
                ? round2(total - assigned)
                : base;

            assigned = round2(assigned + a);

            return [expenseId, id, a];
        });

    } else {
        if (!shares?.length) {
            throw Object.assign(
                new Error('Provide share details for unequal or percentage splitting.'),
                { status: 400 }
            );
        }

        const seen = new Set();
        let sum = 0;

        for (const s of shares) {
            const id = Number(s.memberId);

            if (!allowed.has(id) || seen.has(id)) {
                throw Object.assign(
                    new Error('A selected member is invalid or duplicated.'),
                    { status: 400 }
                );
            }

            seen.add(id);

            const value = type === 'UNEQUAL'
                ? Number(s.amount)
                : Number(s.percentage);

            if (!Number.isFinite(value) || value <= 0) {
                throw Object.assign(
                    new Error('Each share must be positive.'),
                    { status: 400 }
                );
            }

            sum += value;

            out.push([
                expenseId,
                id,
                type === 'UNEQUAL'
                    ? round2(value)
                    : round2(total * value / 100)
            ]);
        }

        if (type === 'UNEQUAL' && round2(sum) !== round2(total)) {
            throw Object.assign(
                new Error('Unequal shares must add up exactly to the expense amount.'),
                { status: 400 }
            );
        }

        if (type === 'PERCENTAGE') {
            if (round2(sum) !== 100) {
                throw Object.assign(
                    new Error('Percentage shares must add up to 100.'),
                    { status: 400 }
                );
            }

            const assigned = round2(out.reduce((a, x) => a + x[2], 0));

            out[out.length - 1][2] = round2(
                out[out.length - 1][2] + total - assigned
            );
        }
    }

    for (const row of out) {
        await conn.execute(
            'INSERT INTO expense_shares(expense_id,member_id,amount_owed) VALUES(?,?,?)',
            row
        );
    }
}

router.get('/api/expenses/household/:id', auth, asyncRoute(async (req, res) => {
    await getHousehold(req.params.id, req.user.id);

    const rows = await query(
        'SELECT id FROM expenses WHERE household_id=? ORDER BY expense_date DESC,id DESC',
        [req.params.id]
    );

    res.json(await Promise.all(rows.map(x => expenseView(x.id))));
}));

router.post('/api/expenses', auth, asyncRoute(async (req, res) => {
    const b = req.body;

    await getHousehold(b.householdId, req.user.id);
    await memberInHousehold(b.paidByMemberId, b.householdId);

    const amount = round2(Number(b.amount));

    if (!b.description?.trim() || !Number.isFinite(amount) || amount <= 0) {
        throw Object.assign(
            new Error('Enter a description and a valid positive amount.'),
            { status: 400 }
        );
    }

    const id = await transaction(async c => {
        const [r] = await c.execute(
            'INSERT INTO expenses(description,amount,category,expense_date,split_type,household_id,paid_by_member_id) VALUES(?,?,?,?,?,?,?)',
            [
                b.description.trim(),
                amount,
                b.category?.trim() || 'Other',
                b.expenseDate || new Date().toISOString().slice(0, 10),
                b.splitType || 'EQUAL',
                b.householdId,
                b.paidByMemberId
            ]
        );

        await saveShares(
            c,
            r.insertId,
            b.householdId,
            amount,
            b.splitType,
            b.shares
        );

        return r.insertId;
    });

    res.status(201).json(await expenseView(id));
}));

router.put('/api/expenses/:id', auth, asyncRoute(async (req, res) => {
    const old = (
        await query(
            'SELECT * FROM expenses WHERE id=?',
            [req.params.id]
        )
    )[0];

    if (!old) {
        throw Object.assign(
            new Error('Expense not found.'),
            { status: 404 }
        );
    }

    await getHousehold(old.household_id, req.user.id);

    const b = req.body;

    if (Number(b.householdId) !== Number(old.household_id)) {
        throw Object.assign(
            new Error('Moving an expense to another household is not supported.'),
            { status: 400 }
        );
    }

    await memberInHousehold(b.paidByMemberId, b.householdId);

    const amount = round2(Number(b.amount));

    const id = await transaction(async c => {
        await c.execute(
            'UPDATE expenses SET description=?,amount=?,category=?,expense_date=?,split_type=?,paid_by_member_id=? WHERE id=?',
            [
                b.description.trim(),
                amount,
                b.category?.trim() || 'Other',
                b.expenseDate || new Date().toISOString().slice(0, 10),
                b.splitType || 'EQUAL',
                b.paidByMemberId,
                old.id
            ]
        );

        await c.execute(
            'DELETE FROM expense_shares WHERE expense_id=?',
            [old.id]
        );

        await saveShares(
            c,
            old.id,
            b.householdId,
            amount,
            b.splitType,
            b.shares
        );

        return old.id;
    });

    res.json(await expenseView(id));
}));

router.delete('/api/expenses/:id', auth, asyncRoute(async (req, res) => {
    const e = (
        await query(
            'SELECT * FROM expenses WHERE id=?',
            [req.params.id]
        )
    )[0];

    if (!e) {
        throw Object.assign(
            new Error('Expense not found.'),
            { status: 404 }
        );
    }

    await getHousehold(e.household_id, req.user.id);

    await query(
        'DELETE FROM expenses WHERE id=?',
        [e.id]
    );

    res.status(204).end();
}));

export default router;