// src/routes/uploadRoutes.ts
import { Router } from 'express';
import { uploadFile, uploadSingle } from '../controllers/uploadController';
import { protect, adminOnly } from '../middleware/authMiddleware';

const router = Router();

// Apply 'uploadSingle' middleware here. It expects the form field name to be 'file'.
router.post('/', protect, adminOnly, uploadSingle, uploadFile);

export default router;