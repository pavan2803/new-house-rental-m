import { Response } from 'express';
import { Payment } from '../models/Payment.model';
import { Booking } from '../models/Booking.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

// Create payment for a booking
export const createPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId, amount, paymentMethod } = req.body;
  const tenantId = req.user!._id;

  const booking = await Booking.findById(bookingId).populate('propertyId');
  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  if (booking.tenantId.toString() !== tenantId.toString()) {
    res.status(403).json({ message: 'Not authorized to make payment for this booking' });
    return;
  }

  if (booking.status !== 'approved') {
    res.status(400).json({ message: 'Can only make payment for approved bookings' });
    return;
  }

  const existingPayment = await Payment.findOne({ booking: bookingId, status: 'completed' });
  if (existingPayment) {
    res.status(400).json({ message: 'Payment already completed for this booking' });
    return;
  }

  const payment = await Payment.create({
    booking: bookingId,
    tenant: tenantId,
    owner: (booking.propertyId as any).owner,
    amount,
    paymentMethod,
    status: 'pending'
  });

  res.status(201).json({
    message: 'Payment initiated successfully',
    payment
  });
});

// Process payment (simulate payment processing)
export const processPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { transactionId } = req.body;

  const payment = await Payment.findById(id);
  if (!payment) {
    res.status(404).json({ message: 'Payment not found' });
    return;
  }

  if (payment.tenant.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized' });
    return;
  }

  if (payment.status !== 'pending') {
    res.status(400).json({ message: 'Payment already processed' });
    return;
  }

  // Simulate payment processing - in real app, integrate with payment gateway
  payment.status = 'completed';
  payment.transactionId = transactionId || `TXN_${Date.now()}`;
  payment.paidAt = new Date();
  await payment.save();

  // Update booking payment status
  await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: 'paid' });

  res.json({
    message: 'Payment completed successfully',
    payment
  });
});

// Get tenant's payments
export const getTenantPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const payments = await Payment.find({ tenant: req.user!._id })
    .populate('booking')
    .populate('owner', 'name email')
    .sort({ createdAt: -1 });

  res.json(payments);
});

// Get owner's received payments
export const getOwnerPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const payments = await Payment.find({ owner: req.user!._id })
    .populate('booking')
    .populate('tenant', 'name email')
    .sort({ createdAt: -1 });

  res.json(payments);
});

// Get payment by ID
export const getPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const payment = await Payment.findById(req.params.id)
    .populate('booking')
    .populate('tenant', 'name email')
    .populate('owner', 'name email');

  if (!payment) {
    res.status(404).json({ message: 'Payment not found' });
    return;
  }

  // Only allow tenant or owner to view
  if (
    payment.tenant._id.toString() !== req.user!._id.toString() &&
    payment.owner._id.toString() !== req.user!._id.toString()
  ) {
    res.status(403).json({ message: 'Not authorized to view this payment' });
    return;
  }

  res.json(payment);
});

// Refund payment (owner only)
export const refundPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    res.status(404).json({ message: 'Payment not found' });
    return;
  }

  if (payment.owner.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to refund this payment' });
    return;
  }

  if (payment.status !== 'completed') {
    res.status(400).json({ message: 'Can only refund completed payments' });
    return;
  }

  payment.status = 'refunded';
  await payment.save();

  // Update booking payment status
  await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: 'refunded' });

  res.json({
    message: 'Payment refunded successfully',
    payment
  });
});
