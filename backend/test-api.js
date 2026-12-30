const assert = require('assert');

const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function req(method, path, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    return { status: res.status, data };
}

async function run() {
    let passed = 0;
    const test = async (name, fn) => {
        await fn();
        passed++;
        console.log(`PASS  ${name}`);
    };

    const runId = Date.now();
    const testEmail = `apitest_${runId}@mobilegear.test`;
    let userToken = '';
    let userId = '';
    let adminToken = '';
    let createdProductId = '';
    let createdOrderId = '';

    await test('GET /health returns ok and dbMode', async () => {
        const r = await req('GET', '/health');
        assert.strictEqual(r.status, 200);
        assert.strictEqual(r.data.status, 'ok');
        assert.ok(['mongodb', 'json'].includes(r.data.dbMode));
        console.log(`      (dbMode: ${r.data.dbMode})`);
    });

    await test('GET /products/categories returns counts and brands', async () => {
        const r = await req('GET', '/products/categories');
        assert.strictEqual(r.status, 200);
        assert.ok(r.data.total > 0);
        assert.ok(Array.isArray(r.data.categories) && r.data.categories.length >= 5);
        assert.ok(Array.isArray(r.data.brands) && r.data.brands.length > 0);
    });

    await test('GET /products filtering, sorting, pagination', async () => {
        const all = await req('GET', '/products');
        assert.strictEqual(all.status, 200);
        assert.ok(Array.isArray(all.data) && all.data.length > 0);

        const mobiles = await req('GET', '/products?category=mobile&sort=price-asc');
        assert.strictEqual(mobiles.status, 200);
        assert.ok(mobiles.data.length > 0);
        assert.ok(mobiles.data.every(p => p.category === 'mobile'));
        assert.ok(mobiles.data[0].price <= mobiles.data[mobiles.data.length - 1].price);

        const paged = await req('GET', '/products?page=1&limit=5');
        assert.strictEqual(paged.status, 200);
        assert.strictEqual(paged.data.items.length, 5);
        assert.ok(paged.data.totalPages >= 1);
    });

    await test('POST /auth/register & GET /auth/me & PUT /auth/profile', async () => {
        const reg = await req('POST', '/auth/register', {
            name: 'API Test User',
            email: testEmail,
            password: 'password123'
        });
        assert.strictEqual(reg.status, 201);
        assert.ok(reg.data.token);
        userToken = reg.data.token;
        userId = reg.data.user.uid;

        const me = await req('GET', '/auth/me', undefined, userToken);
        assert.strictEqual(me.status, 200);
        assert.strictEqual(me.data.user.email, testEmail);

        const prof = await req('PUT', '/auth/profile', { name: 'API Test Updated', phone: '+91 9000000000' }, userToken);
        assert.strictEqual(prof.status, 200);
        assert.strictEqual(prof.data.user.name, 'API Test Updated');
    });

    await test('POST /auth/login rejects wrong password cleanly', async () => {
        const bad = await req('POST', '/auth/login', { email: testEmail, password: 'wrong' });
        assert.strictEqual(bad.status, 401);
    });

    await test('Cart sync PUT/GET/DELETE works', async () => {
        const put = await req('PUT', '/cart', { items: [{ productId: 'm1', quantity: 2 }] }, userToken);
        assert.strictEqual(put.status, 200);
        const get = await req('GET', '/cart', undefined, userToken);
        assert.strictEqual(get.status, 200);
        assert.strictEqual(get.data.items.length, 1);
        assert.strictEqual(get.data.items[0].quantity, 2);
        const del = await req('DELETE', '/cart', undefined, userToken);
        assert.strictEqual(del.status, 200);
    });

    await test('Wishlist toggle POST/GET/DELETE works', async () => {
        const add = await req('POST', '/wishlist/m1', {}, userToken);
        assert.strictEqual(add.status, 200);
        assert.strictEqual(add.data.action, 'added');
        const list = await req('GET', '/wishlist', undefined, userToken);
        assert.strictEqual(list.status, 200);
        assert.ok(list.data.ids.includes('m1'));
        const rem = await req('DELETE', '/wishlist/m1', undefined, userToken);
        assert.strictEqual(rem.status, 200);
        assert.ok(!rem.data.ids.includes('m1'));
    });

    await test('Admin login, stats, and product CRUD work', async () => {
        const login = await req('POST', '/auth/login', {
            email: 'admin@mobilegear.com',
            password: 'admin123'
        });
        assert.strictEqual(login.status, 200);
        assert.strictEqual(login.data.user.role, 'admin');
        adminToken = login.data.token;

        const stats = await req('GET', '/admin/stats', undefined, adminToken);
        assert.strictEqual(stats.status, 200);
        assert.ok(typeof stats.data.totalProducts === 'number');

        const create = await req('POST', '/products', {
            name: `Smoke Test Device ${runId}`,
            brand: 'TestBrand',
            category: 'accessory',
            price: 1299,
            originalPrice: 1599,
            stock: 5,
            description: 'Temporary integration test product'
        }, adminToken);
        assert.strictEqual(create.status, 201);
        createdProductId = create.data.product.id;

        const upd = await req('PUT', `/products/${createdProductId}`, { price: 1199 }, adminToken);
        assert.strictEqual(upd.status, 200);
        assert.strictEqual(upd.data.product.price, 1199);

        const rev = await req('POST', `/products/${createdProductId}/reviews`, {
            rating: 5,
            comment: 'Works great in automated test!'
        }, userToken);
        assert.strictEqual(rev.status, 201);
    });

    await test('Order create decrements stock and cancel restores it', async () => {
        const before = await req('GET', `/products/${createdProductId}`);
        const initialStock = before.data.stock;

        const ord = await req('POST', '/orders', {
            items: [{ productId: createdProductId, quantity: 2 }],
            paymentMethod: 'UPI',
            shippingAddress: {
                name: 'API Test User',
                email: testEmail,
                address: '123 Test Street',
                city: 'Bengaluru',
                state: 'Karnataka',
                zip: '560001',
                phone: '9000000000'
            }
        }, userToken);
        assert.strictEqual(ord.status, 201);
        assert.strictEqual(ord.data.order.totalAmount, 2398);
        assert.strictEqual(ord.data.order.paymentStatus, 'Paid');
        createdOrderId = ord.data.orderId;

        const mid = await req('GET', `/products/${createdProductId}`);
        assert.strictEqual(mid.data.stock, initialStock - 2);

        const myOrders = await req('GET', `/orders/user/${userId}`, undefined, userToken);
        assert.strictEqual(myOrders.status, 200);
        assert.ok(myOrders.data.some(o => o._id === createdOrderId));

        const cancel = await req('POST', `/orders/${createdOrderId}/cancel`, {}, userToken);
        assert.strictEqual(cancel.status, 200);
        assert.strictEqual(cancel.data.order.orderStatus, 'Cancelled');
        assert.strictEqual(cancel.data.order.paymentStatus, 'Refunded');

        const after = await req('GET', `/products/${createdProductId}`);
        assert.strictEqual(after.data.stock, initialStock);
    });

    await test('Admin can delete test product & non-admin is rejected', async () => {
        const forbidden = await req('DELETE', `/products/${createdProductId}`, undefined, userToken);
        assert.strictEqual(forbidden.status, 403);
        const del = await req('DELETE', `/products/${createdProductId}`, undefined, adminToken);
        assert.strictEqual(del.status, 200);
    });

    await test('POST /newsletter validates and accepts valid email', async () => {
        const bad = await req('POST', '/newsletter', { email: 'invalid' });
        assert.strictEqual(bad.status, 400);
        const ok = await req('POST', '/newsletter', { email: 'demo@mobilegear.com' });
        assert.ok([200, 201].includes(ok.status));
    });

    await test('Unknown /api route returns 404 JSON', async () => {
        const r = await req('GET', '/does-not-exist');
        assert.strictEqual(r.status, 404);
        assert.ok(r.data.error);
    });

    console.log(`\nALL ${passed} API TESTS PASSED`);
}

run().catch(err => {
    console.error('\nTEST FAILED:', err);
    process.exit(1);
});
