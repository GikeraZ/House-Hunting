import express from 'express';
import {
  getCategories,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';
import { validateCategory, validateIdParam, validateSlugParam } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', getCategories);
router.get('/slug/:slug', validateSlugParam, getCategoryBySlug);
router.get('/:id', validateIdParam, getCategoryById);

// Admin routes
router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.post('/', validateCategory, createCategory);
router.put('/:id', validateIdParam, validateCategory, updateCategory);
router.delete('/:id', validateIdParam, deleteCategory);

export default router;