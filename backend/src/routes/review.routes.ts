import { Router } from 'express';
import {
  createReview,
  getPropertyReviews,
  getTenantReviews,
  updateReview,
  deleteReview,
  getReview
} from '../controllers/review.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { mongoIdValidation } from '../middleware/validation.middleware';

const router = Router();

// Public route - get property reviews
router.get('/property/:propertyId', getPropertyReviews);

// Protected routes
router.use(authenticate);

// Tenant routes
router.post('/', authorize('tenant'), createReview);
router.get('/tenant/me', authorize('tenant'), getTenantReviews);
router.put('/:id', authorize('tenant'), mongoIdValidation, updateReview);
router.delete('/:id', authorize('tenant'), mongoIdValidation, deleteReview);

// Shared route
router.get('/:id', mongoIdValidation, getReview);

export default router;
