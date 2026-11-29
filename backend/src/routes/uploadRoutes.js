import express from 'express';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { uploadImages, handleImageUpload } from '../controllers/uploadController.js';

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.post('/images', uploadImages, handleImageUpload);

export default router;
