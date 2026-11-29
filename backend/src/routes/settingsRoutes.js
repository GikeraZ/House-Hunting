import express from 'express';
import {
  getPublicSettings,
  getAllSettings,
  getSettingByKey,
  createSetting,
  updateSetting,
  updateSettingsBulk,
  deleteSetting
} from '../controllers/settingsController.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Public route
router.get('/public', getPublicSettings);

// Admin routes
router.use(authenticateToken);
router.use(authorizeRole('admin', 'super_admin'));

router.get('/', getAllSettings);
router.post('/', createSetting);
router.post('/bulk', updateSettingsBulk);
router.get('/:key', getSettingByKey);
router.put('/:key', updateSetting);
router.delete('/:key', deleteSetting);

export default router;