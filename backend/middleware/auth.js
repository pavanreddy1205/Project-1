const { verifyToken } = require('../utils/security');
const { findUserById, sanitizeUser } = require('../db/store');

function extractToken(req) {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
        return header.slice(7).trim();
    }
    return null;
}

async function authenticate(req, res, next) {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({ error: 'Authentication required. Please log in.' });
        }
        const payload = verifyToken(token);
        if (!payload || !payload.uid) {
            return res.status(401).json({ error: 'Session expired or invalid token. Please log in again.' });
        }
        const user = await findUserById(payload.uid);
        if (!user) {
            return res.status(401).json({ error: 'User account not found.' });
        }
        req.user = sanitizeUser(user);
        next();
    } catch (err) {
        next(err);
    }
}

async function optionalAuth(req, res, next) {
    try {
        const token = extractToken(req);
        if (token) {
            const payload = verifyToken(token);
            if (payload && payload.uid) {
                const user = await findUserById(payload.uid);
                if (user) {
                    req.user = sanitizeUser(user);
                }
            }
        }
        next();
    } catch {
        next();
    }
}

function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin privileges required.' });
    }
    next();
}

module.exports = {
    authenticate,
    optionalAuth,
    requireAdmin
};
