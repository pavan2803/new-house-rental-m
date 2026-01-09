import { Response } from 'express';
import { Booking } from '../models/Booking.model';
import { Property } from '../models/Property.model';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

// @desc    Create booking request
// @route   POST /api/bookings
// @access  Private (Tenant only)
export const createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { propertyId, message, moveInDate, duration } = req.body;

  // Check if property exists and is available
  const property = await Property.findById(propertyId);
  if (!property) {
    res.status(404).json({ message: 'Property not found' });
    return;
  }

  if (!property.isAvailable) {
    res.status(400).json({ message: 'Property is not available for booking' });
    return;
  }

  // Check for existing pending booking from same tenant
  const existingBooking = await Booking.findOne({
    propertyId,
    tenantId: req.user!._id,
    status: 'pending'
  });

  if (existingBooking) {
    res.status(400).json({ message: 'You already have a pending booking for this property' });
    return;
  }

  const booking = await Booking.create({
    propertyId,
    tenantId: req.user!._id,
    message,
    moveInDate,
    duration,
    requestTime: new Date()
  });

  const populatedBooking = await Booking.findById(booking._id)
    .populate('propertyId', 'title location rent photos')
    .populate('tenantId', 'name email phone');

  res.status(201).json({
    status: 'success',
    message: 'Booking request submitted successfully',
    data: { booking: populatedBooking }
  });
});

// @desc    Get tenant's bookings
// @route   GET /api/bookings/tenant/me
// @access  Private (Tenant only)
export const getTenantBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const bookings = await Booking.find({ tenantId: req.user!._id })
    .populate('propertyId', 'title location rent photos address')
    .sort({ requestTime: -1 });

  res.status(200).json({
    status: 'success',
    data: { bookings }
  });
});

// @desc    Get bookings for owner's properties
// @route   GET /api/bookings/owner/me
// @access  Private (Owner only)
export const getOwnerBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  // Get owner's properties
  const properties = await Property.find({ ownerId: req.user!._id });
  const propertyIds = properties.map(p => p._id);

  const bookings = await Booking.find({ propertyId: { $in: propertyIds } })
    .populate('propertyId', 'title location rent photos')
    .populate('tenantId', 'name email phone avatar')
    .sort({ requestTime: -1 });

  res.status(200).json({
    status: 'success',
    data: { bookings }
  });
});

// @desc    Update booking status (approve/reject)
// @route   PUT /api/bookings/:id/status
// @access  Private (Owner only)
export const updateBookingStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, ownerNotes } = req.body;

  const booking = await Booking.findById(req.params.id)
    .populate('propertyId');

  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  // Verify owner
  const property = await Property.findById(booking.propertyId);
  if (!property || property.ownerId.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to update this booking' });
    return;
  }

  booking.status = status;
  booking.responseTime = new Date();
  if (ownerNotes) {
    booking.ownerNotes = ownerNotes;
  }

  await booking.save();

  // If approved, optionally mark property as unavailable
  if (status === 'approved') {
    await Property.findByIdAndUpdate(booking.propertyId, { isAvailable: false });
  }

  const updatedBooking = await Booking.findById(booking._id)
    .populate('propertyId', 'title location rent photos')
    .populate('tenantId', 'name email phone');

  res.status(200).json({
    status: 'success',
    message: `Booking ${status} successfully`,
    data: { booking: updatedBooking }
  });
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id)
    .populate('propertyId', 'title location rent photos address ownerId')
    .populate('tenantId', 'name email phone avatar');

  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  // Verify access (tenant or property owner)
  const property = await Property.findById(booking.propertyId);
  const isOwner = property && property.ownerId.toString() === req.user!._id.toString();
  const isTenant = booking.tenantId._id.toString() === req.user!._id.toString();

  if (!isOwner && !isTenant) {
    res.status(403).json({ message: 'Not authorized to view this booking' });
    return;
  }

  res.status(200).json({
    status: 'success',
    data: { booking }
  });
});

// @desc    Cancel booking (tenant only, pending bookings)
// @route   DELETE /api/bookings/:id
// @access  Private (Tenant only)
export const cancelBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  // Verify tenant
  if (booking.tenantId.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to cancel this booking' });
    return;
  }

  // Can only cancel pending bookings
  if (booking.status !== 'pending') {
    res.status(400).json({ message: 'Can only cancel pending bookings' });
    return;
  }

  await booking.deleteOne();

  res.status(200).json({
    status: 'success',
    message: 'Booking cancelled successfully'
  });
});
