import express from 'express';
import {
  getProperties,
  getFeaturedProperties,
  getPropertyById,
  getPropertyBySlug,
  createProperty,
  updateProperty,
  deleteProperty,
  updatePropertyStatus,
  getPropertyStats
} from '../controllers/propertyController.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { validateProperty, validatePropertyQuery, validateIdParam, validateSlugParam } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', validatePropertyQuery, getProperties);
router.get('/featured', getFeaturedProperties);
router.get('/stats', getPropertyStats);
router.get('/slug/:slug', validateSlugParam, getPropertyBySlug);
router.get('/:id', validateIdParam, getPropertyById);

// Admin routes
router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.post('/', validateProperty, createProperty);
router.put('/:id', validateIdParam, validateProperty, updateProperty);
router.delete('/:id', validateIdParam, deleteProperty);
router.patch('/:id/status', validateIdParam, updatePropertyStatus);

export default router;