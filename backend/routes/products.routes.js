const express = require('express');
const router = express.Router();
const {
    listProducts,
    getProductById,
    getProductCategories,
    createProduct,
    updateProduct,
    deleteProduct,
    addProductReview
} = require('../db/store');
const { authenticate, requireAdmin } = require('../middleware/auth');

const VALID_CATEGORIES = ['mobile', 'accessory', 'audio', 'wearable', 'tablet'];

// GET /api/products/categories
router.get('/categories', async (req, res, next) => {
    try {
        const meta = await getProductCategories();
        res.json(meta);
    } catch (err) {
        next(err);
    }
});

// GET /api/products
router.get('/', async (req, res, next) => {
    try {
        const result = await listProducts(req.query);
        // If caller explicitly asks for pagination metadata via ?meta=true or ?page=
        if (req.query.meta === 'true' || req.query.page) {
            return res.json(result);
        }
        res.json(result.items);
    } catch (err) {
        next(err);
    }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
    try {
        const product = await getProductById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    } catch (err) {
        next(err);
    }
});

// POST /api/products/:id/reviews
router.post('/:id/reviews', authenticate, async (req, res, next) => {
    try {
        const { rating, comment } = req.body || {};
        const numericRating = Number(rating);
        if (!numericRating || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
        }
        if (!comment || String(comment).trim().length < 4) {
            return res.status(400).json({ error: 'Please write a short review comment (at least 4 characters).' });
        }
        const updated = await addProductReview(req.params.id, {
            userId: req.user.uid,
            userName: req.user.displayName || req.user.name,
            rating: numericRating,
            comment: String(comment).trim()
        });
        if (!updated) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.status(201).json({ message: 'Review submitted successfully', product: updated });
    } catch (err) {
        next(err);
    }
});

// POST /api/products (Admin)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
    try {
        const { name, price, category } = req.body || {};
        if (!name || String(name).trim().length < 2) {
            return res.status(400).json({ error: 'Product name is required.' });
        }
        if (price === undefined || isNaN(Number(price)) || Number(price) <= 0) {
            return res.status(400).json({ error: 'A valid positive price is required.' });
        }
        if (!VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({ error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}` });
        }
        const created = await createProduct(req.body);
        res.status(201).json({ message: 'Product created successfully', product: created });
    } catch (err) {
        next(err);
    }
});

// PUT /api/products/:id (Admin)
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
    try {
        if (req.body.category && !VALID_CATEGORIES.includes(req.body.category)) {
            return res.status(400).json({ error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}` });
        }
        const updated = await updateProduct(req.params.id, req.body);
        if (!updated) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product updated successfully', product: updated });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
    try {
        const deleted = await deleteProduct(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
