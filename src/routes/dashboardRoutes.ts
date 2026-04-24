import { Router } from 'express';
import { getStats } from '../controllers/dashboardController';
import { protect, adminOnly } from '../middleware/authMiddleware';

const router = Router();

router.get('/stats', protect, adminOnly, getStats);

export default router;
