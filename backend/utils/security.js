const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'mobilegear-dev-secret-change-in-production-2026';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
    return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
    if (!storedHash || typeof storedHash !== 'string') return false;
    // Support legacy plaintext records only if they have no salt separator
    if (!storedHash.includes(':')) {
        const pwBuf = Buffer.from(String(password));
        const storedBuf = Buffer.from(storedHash);
        if (pwBuf.length !== storedBuf.length) return false;
        return crypto.timingSafeEqual(pwBuf, storedBuf);
    }
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const derivedBuffer = crypto.scryptSync(String(password), salt, 64);
    const keyBuffer = Buffer.from(key, 'hex');
    if (derivedBuffer.length !== keyBuffer.length) return false;
    return crypto.timingSafeEqual(derivedBuffer, keyBuffer);
}

function base64UrlEncode(input) {
    return Buffer.from(input)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

function base64UrlDecode(input) {
    const padded = input + '='.repeat((4 - (input.length % 4)) % 4);
    return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

function signToken(payload, expiresInSeconds = TOKEN_TTL_SECONDS) {
    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const body = { ...payload, iat: now, exp: now + expiresInSeconds };
    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedBody = base64UrlEncode(JSON.stringify(body));
    const signingInput = `${encodedHeader}.${encodedBody}`;
    const signature = crypto
        .createHmac('sha256', JWT_SECRET)
        .update(signingInput)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
    return `${signingInput}.${signature}`;
}

function verifyToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [encodedHeader, encodedBody, signature] = parts;
    const signingInput = `${encodedHeader}.${encodedBody}`;
    const expected = crypto
        .createHmac('sha256', JWT_SECRET)
        .update(signingInput)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
    }

    try {
        const payload = JSON.parse(base64UrlDecode(encodedBody));
        if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return payload;
    } catch {
        return null;
    }
}

function generateId(prefix = 'id') {
    return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

module.exports = {
    hashPassword,
    verifyPassword,
    signToken,
    verifyToken,
    generateId
};
