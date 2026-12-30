const express = require('express');
const cors = require('cors');
const os = require('os');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { initDB, getDbMode } = require('./db/store');
const authRoutes = require('./routes/auth.routes');
const productsRoutes = require('./routes/products.routes');
const ordersRoutes = require('./routes/orders.routes');
const cartRoutes = require('./routes/cart.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const { adminRouter, newsletterRouter } = require('./routes/admin.routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(',').map(s => s.trim()),
    credentials: true
}));
app.use(express.json({ limit: '2mb' }));

// Security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

// Simple request logger
app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
        const start = Date.now();
        res.on('finish', () => {
            console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
        });
    }
    next();
});

// Health & root endpoints
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'MobileGear Full-Stack API',
        dbMode: getDbMode(),
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/admin', adminRouter);
app.use('/api/newsletter', newsletterRouter);

// Serve built Angular frontend in production if present
const distBrowserPath = path.join(__dirname, '..', 'dist', 'mobile-shop-app', 'browser');
if (fs.existsSync(distBrowserPath)) {
    app.use(express.static(distBrowserPath));
    // Express 5 wildcard SPA fallback (must exclude /api)
    app.get(/^(?!\/api).*/, (req, res) => {
        res.sendFile(path.join(distBrowserPath, 'index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.json({
            message: 'MobileGear Backend API is running',
            dbMode: getDbMode(),
            endpoints: [
                '/api/health',
                '/api/products',
                '/api/products/categories',
                '/api/auth/login',
                '/api/auth/register',
                '/api/orders',
                '/api/cart',
                '/api/wishlist',
                '/api/admin/stats',
                '/api/newsletter'
            ]
        });
    });
}

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err);
    const status = err.status || 500;
    res.status(status).json({
        error: err.message || 'Internal server error'
    });
});

function getLocalIPs() {
    const interfaces = os.networkInterfaces();
    const ips = [];
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name] || []) {
            if (iface.family === 'IPv4' && !iface.internal) {
                ips.push(iface.address);
            }
        }
    }
    return ips;
}

async function startServer() {
    await initDB();
    app.listen(PORT, HOST, () => {
        const ips = getLocalIPs();
        console.log(`\n🚀 MobileGear API running (${getDbMode().toUpperCase()} mode)`);
        console.log(`   Local:   http://localhost:${PORT}`);
        for (const ip of ips) {
            console.log(`   Network: http://${ip}:${PORT}`);
        }
        console.log(`\n🔐 Demo Accounts:`);
        console.log(`   Admin: admin@mobilegear.com / admin123`);
        console.log(`   User:  demo@mobilegear.com  / demo123\n`);
    });
}

startServer().catch(err => {
    console.error('Fatal startup error:', err);
    process.exit(1);
});
