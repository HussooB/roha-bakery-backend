import { Router } from 'express';
import { addReview, getRelatedProducts } from '../controllers/reviewController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.post('/:id/reviews', protect, addReview);
router.get('/:id/related', getRelatedProducts);

export default router;
