const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { findUserById, updateUser, getProductById } = require('../db/store');

// GET /api/wishlist
router.get('/', authenticate, async (req, res, next) => {
    try {
        const user = await findUserById(req.user.uid);
        const ids = Array.isArray(user?.wishlist) ? user.wishlist : [];
        const products = [];
        for (const id of ids) {
            const p = await getProductById(id);
            if (p) products.push(p);
        }
        res.json({ ids, items: products });
    } catch (err) {
        next(err);
    }
});

// POST /api/wishlist/:productId (toggle or add)
router.post('/:productId', authenticate, async (req, res, next) => {
    try {
        const productId = req.params.productId;
        const product = await getProductById(productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        const user = await findUserById(req.user.uid);
        const current = Array.isArray(user?.wishlist) ? [...user.wishlist] : [];
        let action = 'added';
        if (current.includes(productId)) {
            const nextList = current.filter(id => id !== productId);
            await updateUser(req.user.uid, { wishlist: nextList });
            action = 'removed';
            return res.json({ action, ids: nextList });
        }
        current.unshift(productId);
        await updateUser(req.user.uid, { wishlist: current });
        res.json({ action, ids: current });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/wishlist/:productId
router.delete('/:productId', authenticate, async (req, res, next) => {
    try {
        const user = await findUserById(req.user.uid);
        const nextList = (Array.isArray(user?.wishlist) ? user.wishlist : []).filter(id => id !== req.params.productId);
        await updateUser(req.user.uid, { wishlist: nextList });
        res.json({ action: 'removed', ids: nextList });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
