// src/routes/productRoutes.ts
import express from 'express';
import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController';
import { getRelatedProducts, addReview } from '../controllers/reviewController';
import { protect, adminOnly } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', getAllProducts); // Public
router.get('/:id', getProductById); // Public
router.post('/', protect, adminOnly, createProduct); // Admin only
router.put('/:id', protect, adminOnly, updateProduct); // Admin only
router.delete('/:id', protect, adminOnly, deleteProduct); // Admin only
router.get('/:id/related', getRelatedProducts); // Public
router.post('/:id/reviews', protect, addReview); // Customer only

export default router;