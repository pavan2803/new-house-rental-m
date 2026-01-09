import { Router } from 'express';
import {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties
} from '../controllers/property.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { propertyValidation, mongoIdValidation } from '../middleware/validation.middleware';

const router = Router();

// Public routes
router.get('/', getProperties);
router.get('/:id', mongoIdValidation, getProperty);

// Protected routes (Owner only)
router.get('/owner/me', authenticate, authorize('owner'), getMyProperties);
router.post('/', authenticate, authorize('owner'), propertyValidation, createProperty);
router.put('/:id', authenticate, authorize('owner'), mongoIdValidation, updateProperty);
router.delete('/:id', authenticate, authorize('owner'), mongoIdValidation, deleteProperty);

export default router;
