import express from 'express';
import {
  createViewingRequest,
  getViewingRequests,
  getViewingRequestById,
  updateViewingRequestStatus,
  deleteViewingRequest,
  getViewingRequestStats
} from '../controllers/viewingRequestController.js';
import { authenticateToken, authorizeRole, optionalAuth } from '../middleware/auth.js';
import { validateViewingRequest, validateIdParam } from '../middleware/validation.js';

const router = express.Router();

// Public route
router.post('/', optionalAuth, validateViewingRequest, createViewingRequest);

// Admin routes
router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.get('/', getViewingRequests);
router.get('/stats', getViewingRequestStats);
router.get('/:id', validateIdParam, getViewingRequestById);
router.patch('/:id/status', validateIdParam, updateViewingRequestStatus);
router.delete('/:id', validateIdParam, deleteViewingRequest);

export default router;