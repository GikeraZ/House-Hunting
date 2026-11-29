import express from 'express';
import {
  getDashboardStats,
  getQuickStats
} from '../controllers/dashboardController.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.get('/stats', getDashboardStats);
router.get('/quick-stats', getQuickStats);

export default router;