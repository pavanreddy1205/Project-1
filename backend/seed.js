const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const { generateCatalog } = require('./data/catalog');
const { hashPassword } = require('./utils/security');

const DB_FILE = path.join(__dirname, 'data', 'db.json');
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mobileshop';

async function seedJson() {
    const products = generateCatalog();
    const now = new Date().toISOString();
    const data = {
        products,
        users: [
            {
                id: 'usr_admin_01',
                name: 'MobileGear Admin',
                email: 'admin@mobilegear.com',
                password: hashPassword('admin123'),
                role: 'admin',
                phone: '+91 9876543210',
                defaultAddress: {
                    name: 'MobileGear Admin',
                    email: 'admin@mobilegear.com',
                    address: '100 Tech Park Road',
                    city: 'Bengaluru',
                    state: 'Karnataka',
                    zip: '560001',
                    phone: '+91 9876543210'
                },
                wishlist: ['m1', 'au1'],
                cart: [],
                createdAt: now
            },
            {
                id: 'usr_demo_01',
                name: 'Demo Customer',
                email: 'demo@mobilegear.com',
                password: hashPassword('demo123'),
                role: 'user',
                phone: '+91 9123456780',
                defaultAddress: {
                    name: 'Demo Customer',
                    email: 'demo@mobilegear.com',
                    address: '42 MG Road',
                    city: 'Hyderabad',
                    state: 'Telangana',
                    zip: '500001',
                    phone: '+91 9123456780'
                },
                wishlist: ['m3', 'w1'],
                cart: [],
                createdAt: now
            }
        ],
        orders: [],
        newsletter: []
    };
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ Seeded ${products.length} products and 2 accounts to ${DB_FILE}`);
}

async function seed() {
    try {
        await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 2500 });
        const { initDB } = require('./db/store');
        const col = mongoose.connection.collection('products');
        await col.deleteMany({});
        const products = generateCatalog();
        await col.insertMany(products);
        console.log(`✅ Seeded ${products.length} products into MongoDB`);
        await initDB();
        await mongoose.disconnect();
    } catch (err) {
        console.warn(`⚠️  MongoDB not available (${err.message}), seeding JSON DB instead...`);
        await seedJson();
    }
    process.exit(0);
}

seed();
