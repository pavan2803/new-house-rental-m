import { Router } from 'express';
import {
  createPayment,
  processPayment,
  getTenantPayments,
  getOwnerPayments,
  getPayment,
  refundPayment
} from '../controllers/payment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { mongoIdValidation } from '../middleware/validation.middleware';

const router = Router();

// All routes are protected
router.use(authenticate);

// Tenant routes
router.post('/', authorize('tenant'), createPayment);
router.put('/:id/process', authorize('tenant'), mongoIdValidation, processPayment);
router.get('/tenant/me', authorize('tenant'), getTenantPayments);

// Owner routes
router.get('/owner/me', authorize('owner'), getOwnerPayments);
router.put('/:id/refund', authorize('owner'), mongoIdValidation, refundPayment);

// Shared route
router.get('/:id', mongoIdValidation, getPayment);

export default router;
