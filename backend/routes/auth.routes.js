const express = require('express');
const router = express.Router();
const {
    findUserByEmail,
    findUserById,
    createUser,
    updateUser,
    sanitizeUser
} = require('../db/store');
const { hashPassword, verifyPassword, signToken } = require('../utils/security');
const { authenticate } = require('../middleware/auth');

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password } = req.body || {};
        if (!name || String(name).trim().length < 2) {
            return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
        }
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: 'Please provide a valid email address.' });
        }
        if (!password || String(password).length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
        }

        const existing = await findUserByEmail(email);
        if (existing) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        const user = await createUser({
            name: String(name).trim(),
            email: String(email).trim().toLowerCase(),
            password: hashPassword(password),
            role: 'user'
        });

        const token = signToken({ uid: user.uid, email: user.email, role: user.role });
        res.status(201).json({
            message: 'Account created successfully',
            token,
            user
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body || {};
        if (!isValidEmail(email) || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const record = await findUserByEmail(email);
        if (!record || !verifyPassword(password, record.password)) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Upgrade legacy plaintext password hash transparently
        if (!String(record.password).includes(':')) {
            const uid = record.id || String(record._id);
            await updateUser(uid, { password: hashPassword(password) });
        }

        const user = sanitizeUser(record);
        const token = signToken({ uid: user.uid, email: user.email, role: user.role });
        res.json({
            message: 'Login successful',
            token,
            user
        });
    } catch (err) {
        next(err);
    }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
    res.json({ user: req.user });
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req, res, next) => {
    try {
        const { name, phone, defaultAddress } = req.body || {};
        const updates = {};
        if (name !== undefined) {
            if (String(name).trim().length < 2) {
                return res.status(400).json({ error: 'Name must be at least 2 characters.' });
            }
            updates.name = String(name).trim();
        }
        if (phone !== undefined) updates.phone = String(phone).trim();
        if (defaultAddress && typeof defaultAddress === 'object') {
            updates.defaultAddress = {
                name: String(defaultAddress.name || req.user.name).trim(),
                email: String(defaultAddress.email || req.user.email).trim(),
                address: String(defaultAddress.address || '').trim(),
                city: String(defaultAddress.city || '').trim(),
                state: String(defaultAddress.state || '').trim(),
                zip: String(defaultAddress.zip || '').trim(),
                phone: String(defaultAddress.phone || updates.phone || req.user.phone || '').trim()
            };
        }

        const updated = await updateUser(req.user.uid, updates);
        res.json({ message: 'Profile updated successfully', user: updated });
    } catch (err) {
        next(err);
    }
});

// PUT /api/auth/password
router.put('/password', authenticate, async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body || {};
        if (!currentPassword || !newPassword || String(newPassword).length < 6) {
            return res.status(400).json({ error: 'Current password and a new password (6+ chars) are required.' });
        }
        const record = await findUserById(req.user.uid);
        if (!record || !verifyPassword(currentPassword, record.password)) {
            return res.status(401).json({ error: 'Current password is incorrect.' });
        }
        await updateUser(req.user.uid, { password: hashPassword(newPassword) });
        res.json({ message: 'Password updated successfully.' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
