const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getAdminStats, listUsers, subscribeNewsletter } = require('../db/store');

// GET /api/admin/stats
router.get('/stats', authenticate, requireAdmin, async (req, res, next) => {
    try {
        const stats = await getAdminStats();
        res.json(stats);
    } catch (err) {
        next(err);
    }
});

// GET /api/admin/users
router.get('/users', authenticate, requireAdmin, async (req, res, next) => {
    try {
        const users = await listUsers();
        res.json(users);
    } catch (err) {
        next(err);
    }
});

// Newsletter router exported separately or mounted via server.js
const newsletterRouter = express.Router();
newsletterRouter.post('/', async (req, res, next) => {
    try {
        const { email } = req.body || {};
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
            return res.status(400).json({ error: 'Please enter a valid email address.' });
        }
        const result = await subscribeNewsletter(email);
        res.status(result.alreadySubscribed ? 200 : 201).json({
            message: result.alreadySubscribed
                ? 'You are already subscribed to MobileGear updates!'
                : 'Subscribed! Welcome to MobileGear updates.',
            ...result
        });
    } catch (err) {
        next(err);
    }
});

module.exports = { adminRouter: router, newsletterRouter };
