const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { generateCatalog } = require('../data/catalog');
const { hashPassword, generateId } = require('../utils/security');

const DB_FILE = path.join(__dirname, '..', 'data', 'db.json');

// Mongoose Schemas
const reviewSchema = new mongoose.Schema({
    id: String,
    userId: String,
    userName: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true },
    createdAt: { type: String, default: () => new Date().toISOString() }
}, { _id: false });

const productSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    brand: { type: String, default: 'MobileGear' },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number },
    discount: { type: Number, default: 0 },
    category: {
        type: String,
        enum: ['mobile', 'accessory', 'audio', 'wearable', 'tablet'],
        required: true,
        index: true
    },
    imageUrl: { type: String, required: true },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 10, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    reviews: { type: [reviewSchema], default: [] },
    seller: { type: String, default: 'MobileGear Official' },
    deliveryBy: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    specs: { type: mongoose.Schema.Types.Mixed, default: {} },
    createdAt: { type: String, default: () => new Date().toISOString() }
});

const addressSchema = new mongoose.Schema({
    name: String,
    email: String,
    address: String,
    city: String,
    state: String,
    zip: String,
    phone: String
}, { _id: false });

const userSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    phone: { type: String, default: '' },
    defaultAddress: { type: addressSchema, default: null },
    wishlist: { type: [String], default: [] },
    cart: {
        type: [{
            id: String,
            productId: String,
            quantity: Number
        }],
        default: []
    },
    createdAt: { type: String, default: () => new Date().toISOString() }
});

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, unique: true },
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, default: '' },
    items: [{
        productId: String,
        name: String,
        price: Number,
        quantity: Number,
        imageUrl: String,
        category: String
    }],
    subtotal: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    shippingAddress: addressSchema,
    paymentMethod: { type: String, enum: ['COD', 'Card', 'UPI'], default: 'COD' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Pending' },
    orderStatus: {
        type: String,
        enum: ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Processing'
    },
    createdAt: { type: String, default: () => new Date().toISOString() },
    updatedAt: { type: String, default: () => new Date().toISOString() }
});

const newsletterSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    createdAt: { type: String, default: () => new Date().toISOString() }
});

const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema);
const NewsletterModel = mongoose.models.Newsletter || mongoose.model('Newsletter', newsletterSchema);

let dbMode = 'json'; // 'mongodb' | 'json'
let jsonData = null;

function createDefaultUsers() {
    const now = new Date().toISOString();
    return [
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
    ];
}

function createSampleOrders(products) {
    const p1 = products.find(p => p.id === 'm1') || products[0];
    const p2 = products.find(p => p.id === 'au1') || products[1];
    if (!p1 || !p2) return [];
    const createdAt = new Date(Date.now() - 4 * 86400000).toISOString();
    return [
        {
            _id: 'ord_seed_001',
            orderNumber: 'MG-2026-1001',
            userId: 'usr_demo_01',
            userEmail: 'demo@mobilegear.com',
            items: [
                { productId: p1.id, name: p1.name, price: p1.price, quantity: 1, imageUrl: p1.imageUrl, category: p1.category },
                { productId: p2.id, name: p2.name, price: p2.price, quantity: 1, imageUrl: p2.imageUrl, category: p2.category }
            ],
            subtotal: p1.price + p2.price,
            shippingFee: 0,
            tax: 0,
            totalAmount: p1.price + p2.price,
            shippingAddress: {
                name: 'Demo Customer',
                email: 'demo@mobilegear.com',
                address: '42 MG Road',
                city: 'Hyderabad',
                state: 'Telangana',
                zip: '500001',
                phone: '+91 9123456780'
            },
            paymentMethod: 'Card',
            paymentStatus: 'Paid',
            orderStatus: 'Shipped',
            createdAt,
            updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
        }
    ];
}

function loadJsonDb() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
        try {
            const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
            if (Array.isArray(parsed.products) && Array.isArray(parsed.users) && Array.isArray(parsed.orders)) {
                jsonData = {
                    products: parsed.products,
                    users: parsed.users,
                    orders: parsed.orders,
                    newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : []
                };
                return;
            }
        } catch (err) {
            console.warn('⚠️  Could not parse db.json, recreating seed database:', err.message);
        }
    }
    const products = generateCatalog();
    jsonData = {
        products,
        users: createDefaultUsers(),
        orders: createSampleOrders(products),
        newsletter: []
    };
    saveJsonDb();
}

function saveJsonDb() {
    if (!jsonData) return;
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(jsonData, null, 2), 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
}

function sanitizeUser(user) {
    if (!user) return null;
    const plain = user.toObject ? user.toObject() : { ...user };
    const uid = plain.id || String(plain._id);
    return {
        uid,
        id: uid,
        name: plain.name,
        displayName: plain.name,
        email: plain.email,
        role: plain.role || 'user',
        phone: plain.phone || '',
        defaultAddress: plain.defaultAddress || null,
        wishlist: plain.wishlist || [],
        cart: plain.cart || [],
        createdAt: plain.createdAt
    };
}

function normalizeProduct(p) {
    if (!p) return null;
    const plain = p.toObject ? p.toObject() : { ...p };
    const images = Array.isArray(plain.images) && plain.images.length > 0
        ? plain.images
        : (plain.imageUrl ? [plain.imageUrl] : []);
    return {
        ...plain,
        imageUrl: plain.imageUrl || images[0] || '',
        images,
        reviews: Array.isArray(plain.reviews) ? plain.reviews : []
    };
}

function normalizeOrder(o) {
    if (!o) return null;
    const plain = o.toObject ? o.toObject() : { ...o };
    return {
        ...plain,
        _id: String(plain._id || plain.id),
        items: Array.isArray(plain.items) ? plain.items : []
    };
}

async function seedMongoIfNeeded() {
    const productCount = await ProductModel.countDocuments();
    if (productCount === 0) {
        const products = generateCatalog();
        await ProductModel.insertMany(products);
        console.log(`🌱 Seeded ${products.length} products into MongoDB`);
    }
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
        await UserModel.insertMany(createDefaultUsers());
        console.log('🌱 Seeded default admin & demo accounts into MongoDB');
    }
    const orderCount = await OrderModel.countDocuments();
    if (orderCount === 0) {
        const sampleProducts = await ProductModel.find().limit(20).lean();
        const sampleOrders = createSampleOrders(sampleProducts).map(({ _id, ...rest }) => rest);
        if (sampleOrders.length > 0) {
            await OrderModel.insertMany(sampleOrders);
        }
    }
}

async function initDB() {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mobileshop';
    const forceJson = process.env.USE_JSON_DB === 'true';

    if (!forceJson) {
        try {
            await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 2500 });
            dbMode = 'mongodb';
            console.log(`✅ MongoDB Connected (${mongoURI.replace(/\/\/[^@]+@/, '//***@')})`);
            await seedMongoIfNeeded();
            return dbMode;
        } catch (err) {
            console.warn(`⚠️  MongoDB unavailable (${err.message}). Using persistent JSON database: ${DB_FILE}`);
        }
    }

    dbMode = 'json';
    loadJsonDb();
    console.log(`✅ Persistent JSON DB ready (${jsonData.products.length} products, ${jsonData.users.length} users, ${jsonData.orders.length} orders)`);
    return dbMode;
}

function getDbMode() {
    return dbMode;
}

// --- Query Helpers ---
function filterAndSortProducts(list, options = {}) {
    let result = list.map(normalizeProduct);
    const {
        category,
        brand,
        search,
        minPrice,
        maxPrice,
        featured,
        sort = 'featured'
    } = options;

    if (category && category !== 'all') {
        result = result.filter(p => p.category === category);
    }
    if (brand && brand !== 'all') {
        const brandLower = brand.toLowerCase();
        result = result.filter(p => (p.brand || '').toLowerCase() === brandLower);
    }
    if (featured === 'true' || featured === true) {
        const feat = result.filter(p => p.featured);
        result = feat.length >= 4 ? feat : [...result].sort((a, b) => b.rating - a.rating).slice(0, 8);
    }
    if (minPrice !== undefined && minPrice !== '' && !isNaN(Number(minPrice))) {
        result = result.filter(p => p.price >= Number(minPrice));
    }
    if (maxPrice !== undefined && maxPrice !== '' && !isNaN(Number(maxPrice))) {
        result = result.filter(p => p.price <= Number(maxPrice));
    }
    if (search && String(search).trim()) {
        const q = String(search).trim().toLowerCase();
        result = result.filter(p =>
            p.name.toLowerCase().includes(q) ||
            (p.brand || '').toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q) ||
            (p.category || '').toLowerCase().includes(q)
        );
    }

    switch (sort) {
        case 'price-asc':
            result.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            result.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        case 'newest':
            result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
            break;
        case 'discount':
            result.sort((a, b) => (b.discount || 0) - (a.discount || 0));
            break;
        default:
            result.sort((a, b) => (Number(!!b.featured) - Number(!!a.featured)) || ((b.rating || 0) - (a.rating || 0)));
            break;
    }

    return result;
}

// --- Products API ---
async function listProducts(options = {}) {
    const raw = dbMode === 'mongodb' ? await ProductModel.find().lean() : jsonData.products;
    const filtered = filterAndSortProducts(raw, options);
    const page = options.page ? Math.max(1, parseInt(options.page, 10) || 1) : null;
    const limit = options.limit ? Math.max(1, Math.min(200, parseInt(options.limit, 10) || 24)) : null;

    if (page && limit) {
        const start = (page - 1) * limit;
        return {
            items: filtered.slice(start, start + limit),
            total: filtered.length,
            page,
            limit,
            totalPages: Math.ceil(filtered.length / limit)
        };
    }
    return { items: filtered, total: filtered.length };
}

async function getProductById(id) {
    if (dbMode === 'mongodb') {
        const doc = await ProductModel.findOne({ id }).lean();
        return normalizeProduct(doc);
    }
    return normalizeProduct(jsonData.products.find(p => p.id === id));
}

async function getProductCategories() {
    const raw = dbMode === 'mongodb' ? await ProductModel.find().lean() : jsonData.products;
    const counts = {};
    const brands = new Set();
    for (const p of raw) {
        counts[p.category] = (counts[p.category] || 0) + 1;
        if (p.brand) brands.add(p.brand);
    }
    return {
        categories: Object.entries(counts).map(([name, count]) => ({ name, count })),
        brands: Array.from(brands).sort(),
        total: raw.length
    };
}

async function createProduct(data) {
    const images = Array.isArray(data.images) && data.images.length > 0
        ? data.images.filter(Boolean)
        : (data.imageUrl ? [data.imageUrl] : []);
    const price = Number(data.price);
    const originalPrice = data.originalPrice ? Number(data.originalPrice) : price;
    const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : Number(data.discount || 0);

    const product = {
        id: data.id || generateId(data.category ? data.category.charAt(0) : 'p'),
        name: String(data.name).trim(),
        brand: String(data.brand || 'MobileGear').trim(),
        description: String(data.description || '').trim(),
        price,
        originalPrice,
        discount,
        category: data.category,
        imageUrl: data.imageUrl || images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900',
        images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900'],
        stock: Math.max(0, Number(data.stock ?? 10)),
        rating: Math.max(0, Math.min(5, Number(data.rating ?? 4.5))),
        reviewsCount: 0,
        reviews: [],
        seller: String(data.seller || 'MobileGear Official').trim(),
        deliveryBy: data.deliveryBy || new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
        featured: Boolean(data.featured),
        specs: data.specs && typeof data.specs === 'object' ? data.specs : {},
        createdAt: new Date().toISOString()
    };

    if (dbMode === 'mongodb') {
        const created = await ProductModel.create(product);
        return normalizeProduct(created);
    }
    jsonData.products.unshift(product);
    saveJsonDb();
    return normalizeProduct(product);
}

async function updateProduct(id, updates) {
    const allowed = ['name', 'brand', 'description', 'price', 'originalPrice', 'discount', 'category', 'imageUrl', 'images', 'stock', 'rating', 'seller', 'deliveryBy', 'featured', 'specs'];
    const clean = {};
    for (const key of allowed) {
        if (updates[key] !== undefined) clean[key] = updates[key];
    }
    if (clean.images && Array.isArray(clean.images)) {
        clean.images = clean.images.filter(Boolean);
        if (!clean.imageUrl && clean.images.length > 0) clean.imageUrl = clean.images[0];
    }
    if (clean.price !== undefined) clean.price = Math.max(0, Number(clean.price));
    if (clean.originalPrice !== undefined) clean.originalPrice = Math.max(0, Number(clean.originalPrice));
    if (clean.stock !== undefined) clean.stock = Math.max(0, Number(clean.stock));

    if (dbMode === 'mongodb') {
        const updated = await ProductModel.findOneAndUpdate({ id }, { $set: clean }, { new: true }).lean();
        return normalizeProduct(updated);
    }
    const idx = jsonData.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    jsonData.products[idx] = { ...jsonData.products[idx], ...clean };
    saveJsonDb();
    return normalizeProduct(jsonData.products[idx]);
}

async function deleteProduct(id) {
    if (dbMode === 'mongodb') {
        const deleted = await ProductModel.findOneAndDelete({ id }).lean();
        return Boolean(deleted);
    }
    const before = jsonData.products.length;
    jsonData.products = jsonData.products.filter(p => p.id !== id);
    if (jsonData.products.length === before) return false;
    saveJsonDb();
    return true;
}

async function addProductReview(productId, review) {
    const entry = {
        id: generateId('rev'),
        userId: review.userId,
        userName: review.userName,
        rating: Math.max(1, Math.min(5, Number(review.rating))),
        comment: String(review.comment).trim(),
        createdAt: new Date().toISOString()
    };

    if (dbMode === 'mongodb') {
        const product = await ProductModel.findOne({ id: productId });
        if (!product) return null;
        product.reviews.unshift(entry);
        const totalReviews = product.reviews.length;
        const avg = product.reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;
        product.rating = parseFloat(avg.toFixed(1));
        product.reviewsCount = Math.max(product.reviewsCount + 1, totalReviews);
        await product.save();
        return normalizeProduct(product);
    }

    const idx = jsonData.products.findIndex(p => p.id === productId);
    if (idx === -1) return null;
    const p = jsonData.products[idx];
    const reviews = Array.isArray(p.reviews) ? [entry, ...p.reviews] : [entry];
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    jsonData.products[idx] = {
        ...p,
        reviews,
        rating: parseFloat(avg.toFixed(1)),
        reviewsCount: Math.max((p.reviewsCount || 0) + 1, reviews.length)
    };
    saveJsonDb();
    return normalizeProduct(jsonData.products[idx]);
}

async function adjustStock(productId, delta) {
    if (dbMode === 'mongodb') {
        const product = await ProductModel.findOne({ id: productId });
        if (!product) return null;
        product.stock = Math.max(0, product.stock + delta);
        await product.save();
        return product.stock;
    }
    const idx = jsonData.products.findIndex(p => p.id === productId);
    if (idx === -1) return null;
    jsonData.products[idx].stock = Math.max(0, (jsonData.products[idx].stock || 0) + delta);
    saveJsonDb();
    return jsonData.products[idx].stock;
}

// --- Users API ---
async function findUserByEmail(email) {
    const normalized = String(email).trim().toLowerCase();
    if (dbMode === 'mongodb') {
        return UserModel.findOne({ email: normalized }).lean();
    }
    return jsonData.users.find(u => u.email.toLowerCase() === normalized) || null;
}

async function findUserById(id) {
    if (dbMode === 'mongodb') {
        const query = mongoose.Types.ObjectId.isValid(id) ? { $or: [{ id }, { _id: id }] } : { id };
        return UserModel.findOne(query).lean();
    }
    return jsonData.users.find(u => u.id === id) || null;
}

async function createUser({ name, email, password, role = 'user' }) {
    const user = {
        id: generateId('usr'),
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        password,
        role,
        phone: '',
        defaultAddress: null,
        wishlist: [],
        cart: [],
        createdAt: new Date().toISOString()
    };
    if (dbMode === 'mongodb') {
        const created = await UserModel.create(user);
        return sanitizeUser(created);
    }
    jsonData.users.push(user);
    saveJsonDb();
    return sanitizeUser(user);
}

async function updateUser(id, updates) {
    const allowed = ['name', 'phone', 'defaultAddress', 'password', 'wishlist', 'cart'];
    const clean = {};
    for (const key of allowed) {
        if (updates[key] !== undefined) clean[key] = updates[key];
    }
    if (dbMode === 'mongodb') {
        const updated = await UserModel.findOneAndUpdate({ id }, { $set: clean }, { new: true }).lean();
        return sanitizeUser(updated);
    }
    const idx = jsonData.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    jsonData.users[idx] = { ...jsonData.users[idx], ...clean };
    saveJsonDb();
    return sanitizeUser(jsonData.users[idx]);
}

async function listUsers() {
    if (dbMode === 'mongodb') {
        const users = await UserModel.find().sort({ createdAt: -1 }).lean();
        return users.map(sanitizeUser);
    }
    return [...jsonData.users].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(sanitizeUser);
}

// --- Orders API ---
async function createOrder(orderData) {
    const orderNumber = `MG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    const record = {
        orderNumber,
        ...orderData,
        createdAt: now,
        updatedAt: now
    };
    if (dbMode === 'mongodb') {
        const created = await OrderModel.create(record);
        return normalizeOrder(created);
    }
    const full = { _id: generateId('ord'), ...record };
    jsonData.orders.unshift(full);
    saveJsonDb();
    return normalizeOrder(full);
}

async function listOrdersByUser(userId) {
    if (dbMode === 'mongodb') {
        const docs = await OrderModel.find({ userId }).sort({ createdAt: -1 }).lean();
        return docs.map(normalizeOrder);
    }
    return jsonData.orders
        .filter(o => o.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map(normalizeOrder);
}

async function listAllOrders() {
    if (dbMode === 'mongodb') {
        const docs = await OrderModel.find().sort({ createdAt: -1 }).lean();
        return docs.map(normalizeOrder);
    }
    return [...jsonData.orders]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map(normalizeOrder);
}

async function getOrderById(id) {
    if (dbMode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        const doc = await OrderModel.findById(id).lean();
        return normalizeOrder(doc);
    }
    return normalizeOrder(jsonData.orders.find(o => o._id === id));
}

async function updateOrder(id, updates) {
    const clean = { ...updates, updatedAt: new Date().toISOString() };
    if (dbMode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        const doc = await OrderModel.findByIdAndUpdate(id, { $set: clean }, { new: true }).lean();
        return normalizeOrder(doc);
    }
    const idx = jsonData.orders.findIndex(o => o._id === id);
    if (idx === -1) return null;
    jsonData.orders[idx] = { ...jsonData.orders[idx], ...clean };
    saveJsonDb();
    return normalizeOrder(jsonData.orders[idx]);
}

// --- Newsletter API ---
async function subscribeNewsletter(email) {
    const normalized = String(email).trim().toLowerCase();
    if (dbMode === 'mongodb') {
        const existing = await NewsletterModel.findOne({ email: normalized });
        if (existing) return { alreadySubscribed: true, email: normalized };
        await NewsletterModel.create({ email: normalized });
        return { alreadySubscribed: false, email: normalized };
    }
    if (jsonData.newsletter.some(n => n.email === normalized)) {
        return { alreadySubscribed: true, email: normalized };
    }
    jsonData.newsletter.push({ email: normalized, createdAt: new Date().toISOString() });
    saveJsonDb();
    return { alreadySubscribed: false, email: normalized };
}

async function getAdminStats() {
    const [productsRes, orders, users] = await Promise.all([
        listProducts({}),
        listAllOrders(),
        listUsers()
    ]);
    const products = productsRes.items;
    const validOrders = orders.filter(o => o.orderStatus !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const lowStockProducts = products.filter(p => (p.stock || 0) <= 10);
    const statusBreakdown = {};
    for (const o of orders) {
        statusBreakdown[o.orderStatus] = (statusBreakdown[o.orderStatus] || 0) + 1;
    }
    const categoryRevenue = {};
    for (const o of validOrders) {
        for (const item of o.items) {
            const cat = item.category || 'other';
            categoryRevenue[cat] = (categoryRevenue[cat] || 0) + (item.price || 0) * (item.quantity || 1);
        }
    }
    const subscribers = dbMode === 'mongodb' ? await NewsletterModel.countDocuments() : jsonData.newsletter.length;

    return {
        dbMode,
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: products.length,
        totalUsers: users.length,
        lowStockCount: lowStockProducts.length,
        lowStockProducts: lowStockProducts.slice(0, 8),
        subscribers,
        statusBreakdown,
        categoryRevenue,
        recentOrders: orders.slice(0, 6)
    };
}

module.exports = {
    initDB,
    getDbMode,
    sanitizeUser,
    listProducts,
    getProductById,
    getProductCategories,
    createProduct,
    updateProduct,
    deleteProduct,
    addProductReview,
    adjustStock,
    findUserByEmail,
    findUserById,
    createUser,
    updateUser,
    listUsers,
    createOrder,
    listOrdersByUser,
    listAllOrders,
    getOrderById,
    updateOrder,
    subscribeNewsletter,
    getAdminStats
};
