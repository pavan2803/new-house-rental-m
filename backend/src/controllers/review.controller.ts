import { Response } from 'express';
import { Review } from '../models/Review.model';
import { Booking } from '../models/Booking.model';
import { Property } from '../models/Property.model';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

// Create a review for a completed booking
export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId, rating, comment } = req.body;
  const tenantId = req.user!._id;

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  if (booking.tenantId.toString() !== tenantId.toString()) {
    res.status(403).json({ message: 'Not authorized to review this booking' });
    return;
  }

  if (booking.status !== 'approved') {
    res.status(400).json({ message: 'Can only review approved bookings' });
    return;
  }

  const existingReview = await Review.findOne({ booking: bookingId });
  if (existingReview) {
    res.status(400).json({ message: 'Review already exists for this booking' });
    return;
  }

  const review = await Review.create({
    property: booking.propertyId,
    tenant: tenantId,
    booking: bookingId,
    rating,
    comment
  });

  // Update property average rating
  const avgResult = await (Review as any).calculateAverageRating(booking.propertyId);
  await Property.findByIdAndUpdate(booking.propertyId, {
    rating: avgResult.averageRating,
    reviewCount: avgResult.count
  });

  res.status(201).json({
    message: 'Review created successfully',
    review
  });
});

// Get reviews for a property
export const getPropertyReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { propertyId } = req.params;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const reviews = await Review.find({ property: propertyId })
    .populate('tenant', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments({ property: propertyId });

  res.json({
    reviews,
    pagination: {
      current: page,
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// Get tenant's reviews
export const getTenantReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ tenant: req.user!._id })
    .populate('property', 'title images address')
    .sort({ createdAt: -1 });

  res.json(reviews);
});

// Update a review
export const updateReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { rating, comment } = req.body;
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404).json({ message: 'Review not found' });
    return;
  }

  if (review.tenant.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to update this review' });
    return;
  }

  review.rating = rating || review.rating;
  review.comment = comment || review.comment;
  await review.save();

  // Update property average rating
  const avgResult = await (Review as any).calculateAverageRating(review.property);
  await Property.findByIdAndUpdate(review.property, {
    rating: avgResult.averageRating,
    reviewCount: avgResult.count
  });

  res.json({
    message: 'Review updated successfully',
    review
  });
});

// Delete a review
export const deleteReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404).json({ message: 'Review not found' });
    return;
  }

  if (review.tenant.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to delete this review' });
    return;
  }

  const propertyId = review.property;
  await review.deleteOne();

  // Update property average rating
  const avgResult = await (Review as any).calculateAverageRating(propertyId);
  await Property.findByIdAndUpdate(propertyId, {
    rating: avgResult.averageRating || 0,
    reviewCount: avgResult.count || 0
  });

  res.json({ message: 'Review deleted successfully' });
});

// Get review by ID
export const getReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const review = await Review.findById(req.params.id)
    .populate('tenant', 'name avatar')
    .populate('property', 'title images');

  if (!review) {
    res.status(404).json({ message: 'Review not found' });
    return;
  }

  res.json(review);
});
