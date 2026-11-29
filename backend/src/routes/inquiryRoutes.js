import express from 'express';
import {
  createInquiry,
  createContactInquiry,
  getInquiries,
  getInquiryById,
  updateInquiryStatus,
  deleteInquiry,
  getInquiryStats
} from '../controllers/inquiryController.js';
import { authenticateToken, authorizeRole, optionalAuth } from '../middleware/auth.js';
import { validateInquiry, validateContact, validateIdParam } from '../middleware/validation.js';

const router = express.Router();

router.post('/contact', validateContact, createContactInquiry);
router.post('/', optionalAuth, validateInquiry, createInquiry);

// Admin routes
router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.get('/', getInquiries);
router.get('/stats', getInquiryStats);
router.get('/:id', validateIdParam, getInquiryById);
router.patch('/:id/status', validateIdParam, updateInquiryStatus);
router.delete('/:id', validateIdParam, deleteInquiry);

export default router;