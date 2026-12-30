const express = require('express');
const router = express.Router();
const {
    getProductById,
    adjustStock,
    createOrder,
    listOrdersByUser,
    listAllOrders,
    getOrderById,
    updateOrder
} = require('../db/store');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');

const VALID_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const VALID_PAYMENT_METHODS = ['COD', 'Card', 'UPI'];

// POST /api/orders
router.post('/', optionalAuth, async (req, res, next) => {
    try {
        const { items, shippingAddress, paymentMethod = 'COD', userId } = req.body || {};

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Order must contain at least one item.' });
        }
        if (!shippingAddress || !shippingAddress.name || !shippingAddress.address || !shippingAddress.city || !shippingAddress.zip || !shippingAddress.phone) {
            return res.status(400).json({ error: 'Complete shipping address and phone number are required.' });
        }
        if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
            return res.status(400).json({ error: 'Invalid payment method.' });
        }

        // Verify products, compute authoritative total, and validate stock
        const verifiedItems = [];
        let subtotal = 0;

        for (const reqItem of items) {
            const qty = Math.max(1, parseInt(reqItem.quantity, 10) || 1);
            const product = await getProductById(reqItem.productId);
            if (!product) {
                return res.status(400).json({ error: `Product not found: ${reqItem.name || reqItem.productId}` });
            }
            if (product.stock < qty) {
                return res.status(409).json({ error: `Insufficient stock for ${product.name}. Only ${product.stock} left.` });
            }
            subtotal += product.price * qty;
            verifiedItems.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: qty,
                imageUrl: product.imageUrl,
                category: product.category
            });
        }

        // Decrement stock
        for (const item of verifiedItems) {
            await adjustStock(item.productId, -item.quantity);
        }

        const shippingFee = 0;
        const tax = 0;
        const totalAmount = subtotal + shippingFee + tax;
        const resolvedUserId = req.user ? req.user.uid : (userId || 'guest');
        const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';

        const savedOrder = await createOrder({
            userId: resolvedUserId,
            userEmail: req.user?.email || shippingAddress.email || '',
            items: verifiedItems,
            subtotal,
            shippingFee,
            tax,
            totalAmount,
            shippingAddress: {
                name: String(shippingAddress.name).trim(),
                email: String(shippingAddress.email || req.user?.email || '').trim(),
                address: String(shippingAddress.address).trim(),
                city: String(shippingAddress.city).trim(),
                state: String(shippingAddress.state || '').trim(),
                zip: String(shippingAddress.zip).trim(),
                phone: String(shippingAddress.phone).trim()
            },
            paymentMethod,
            paymentStatus,
            orderStatus: 'Processing'
        });

        res.status(201).json({
            message: 'Order placed successfully',
            orderId: savedOrder._id,
            orderNumber: savedOrder.orderNumber,
            status: savedOrder.paymentStatus,
            order: savedOrder
        });
    } catch (err) {
        next(err);
    }
});

// GET /api/orders (Admin all orders)
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
    try {
        const orders = await listAllOrders();
        res.json(orders);
    } catch (err) {
        next(err);
    }
});

// GET /api/orders/user/:userId
router.get('/user/:userId', authenticate, async (req, res, next) => {
    try {
        if (req.user.uid !== req.params.userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view these orders.' });
        }
        const orders = await listOrdersByUser(req.params.userId);
        res.json(orders);
    } catch (err) {
        next(err);
    }
});

// GET /api/orders/:id
router.get('/:id', authenticate, async (req, res, next) => {
    try {
        const order = await getOrderById(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        if (order.userId !== req.user.uid && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view this order.' });
        }
        res.json(order);
    } catch (err) {
        next(err);
    }
});

// PATCH /api/orders/:id/status (Admin)
router.patch('/:id/status', authenticate, requireAdmin, async (req, res, next) => {
    try {
        const { orderStatus, paymentStatus } = req.body || {};
        const order = await getOrderById(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        const updates = {};
        if (orderStatus) {
            if (!VALID_STATUSES.includes(orderStatus)) {
                return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
            }
            updates.orderStatus = orderStatus;
            // Restore stock if newly cancelled
            if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
                for (const item of order.items) {
                    await adjustStock(item.productId, item.quantity);
                }
                if (order.paymentStatus === 'Paid') {
                    updates.paymentStatus = 'Refunded';
                }
            }
        }
        if (paymentStatus && ['Pending', 'Paid', 'Refunded'].includes(paymentStatus)) {
            updates.paymentStatus = paymentStatus;
        }
        const updated = await updateOrder(req.params.id, updates);
        res.json({ message: 'Order updated successfully', order: updated });
    } catch (err) {
        next(err);
    }
});

// POST /api/orders/:id/cancel (Owner or Admin)
router.post('/:id/cancel', authenticate, async (req, res, next) => {
    try {
        const order = await getOrderById(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        if (order.userId !== req.user.uid && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to cancel this order.' });
        }
        if (['Shipped', 'Delivered', 'Cancelled'].includes(order.orderStatus)) {
            return res.status(400).json({ error: `Cannot cancel an order that is already ${order.orderStatus}.` });
        }
        for (const item of order.items) {
            await adjustStock(item.productId, item.quantity);
        }
        const updated = await updateOrder(req.params.id, {
            orderStatus: 'Cancelled',
            paymentStatus: order.paymentStatus === 'Paid' ? 'Refunded' : order.paymentStatus
        });
        res.json({ message: 'Order cancelled and stock restored.', order: updated });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
