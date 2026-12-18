import { Router } from 'express';

import { query } from '../config/database.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { asyncHandler as asyncRoute } from '../utils/asyncHandler.js';
import { mustOwner } from '../services/access.service.js';

const router = Router();

router.post('/api/households/:id/notifications', auth, asyncRoute(async (req, res) => {
    const hid = req.params.id;

    await mustOwner(hid, req.user.id);

    const title = String(req.body.title || '').trim();
    const message = String(req.body.message || '').trim();

    if (
        !title ||
        title.length > 150 ||
        !message ||
        message.length > 1000
    ) {
        throw Object.assign(
            new Error('Enter a title and message within the allowed lengths.'),
            { status: 400 }
        );
    }

    const recipients = await query(
        'SELECT user_id FROM household_memberships WHERE household_id=? AND user_id<>?',
        [hid, req.user.id]
    );

    for (const r of recipients) {
        await query(
            'INSERT INTO notifications(household_id,sender_id,recipient_id,title,message) VALUES(?,?,?,?,?)',
            [hid, req.user.id, r.user_id, title, message]
        );
    }

    res.status(201).json({
        message: 'Notification sent successfully.'
    });
}));

router.get('/api/notifications', auth, asyncRoute(async (req, res) => {
    res.json(
        await query(
            'SELECT n.id,n.household_id householdId,u.name senderName,n.title,n.message,n.created_at createdAt,n.read_at readAt FROM notifications n JOIN app_users u ON u.id=n.sender_id WHERE n.recipient_id=? ORDER BY n.created_at DESC',
            [req.user.id]
        )
    );
}));

router.get('/api/notifications/unread-count', auth, asyncRoute(async (req, res) => {
    const r = (
        await query(
            'SELECT COUNT(*) count FROM notifications WHERE recipient_id=? AND read_at IS NULL',
            [req.user.id]
        )
    )[0];

    res.json({
        count: r.count
    });
}));

router.patch('/api/notifications/:id/read', auth, asyncRoute(async (req, res) => {
    const r = await query(
        'UPDATE notifications SET read_at=NOW() WHERE id=? AND recipient_id=?',
        [req.params.id, req.user.id]
    );

    if (!r.affectedRows) {
        throw Object.assign(
            new Error('Notification not found.'),
            { status: 404 }
        );
    }

    res.json({
        message: 'Notification marked as read.'
    });
}));

export default router;