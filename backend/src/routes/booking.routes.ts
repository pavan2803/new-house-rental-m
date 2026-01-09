import { Router } from 'express';
import {
  createBooking,
  getTenantBookings,
  getOwnerBookings,
  updateBookingStatus,
  getBooking,
  cancelBooking
} from '../controllers/booking.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { bookingValidation, bookingStatusValidation, mongoIdValidation } from '../middleware/validation.middleware';

const router = Router();

// All routes are protected
router.use(authenticate);

// Tenant routes
router.post('/', authorize('tenant'), bookingValidation, createBooking);
router.get('/tenant/me', authorize('tenant'), getTenantBookings);
router.delete('/:id', authorize('tenant'), mongoIdValidation, cancelBooking);

// Owner routes
router.get('/owner/me', authorize('owner'), getOwnerBookings);
router.put('/:id/status', authorize('owner'), mongoIdValidation, bookingStatusValidation, updateBookingStatus);

// Shared route
router.get('/:id', mongoIdValidation, getBooking);

export default router;
