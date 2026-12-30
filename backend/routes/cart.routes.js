const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { findUserById, updateUser, getProductById } = require('../db/store');

// GET /api/cart - returns hydrated cart items
router.get('/', authenticate, async (req, res, next) => {
    try {
        const user = await findUserById(req.user.uid);
        const rawCart = Array.isArray(user?.cart) ? user.cart : [];
        const hydrated = [];
        for (const entry of rawCart) {
            const product = await getProductById(entry.productId);
            if (product) {
                hydrated.push({
                    id: entry.id || `ci_${product.id}`,
                    product,
                    quantity: Math.max(1, Number(entry.quantity) || 1)
                });
            }
        }
        res.json({ items: hydrated });
    } catch (err) {
        next(err);
    }
});

// PUT /api/cart - sync full cart array
router.put('/', authenticate, async (req, res, next) => {
    try {
        const { items } = req.body || {};
        if (!Array.isArray(items)) {
            return res.status(400).json({ error: 'items must be an array.' });
        }
        const compact = items
            .filter(i => i && (i.productId || i.product?.id))
            .map(i => ({
                id: String(i.id || `ci_${i.productId || i.product.id}`),
                productId: String(i.productId || i.product.id),
                quantity: Math.max(1, parseInt(i.quantity, 10) || 1)
            }));
        await updateUser(req.user.uid, { cart: compact });
        res.json({ message: 'Cart synchronized', count: compact.length });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/cart - clear cart
router.delete('/', authenticate, async (req, res, next) => {
    try {
        await updateUser(req.user.uid, { cart: [] });
        res.json({ message: 'Cart cleared' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
