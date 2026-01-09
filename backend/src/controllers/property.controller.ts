import { Request, Response } from 'express';
import { Property } from '../models/Property.model';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

// @desc    Get all properties with filters
// @route   GET /api/properties
// @access  Public
export const getProperties = asyncHandler(async (req: Request, res: Response) => {
  const {
    location,
    minRent,
    maxRent,
    bedrooms,
    amenities,
    page = 1,
    limit = 10
  } = req.query;

  // Build filter query
  const filter: any = { isAvailable: true };

  if (location) {
    filter.location = { $regex: location, $options: 'i' };
  }

  if (minRent || maxRent) {
    filter.rent = {};
    if (minRent) filter.rent.$gte = Number(minRent);
    if (maxRent) filter.rent.$lte = Number(maxRent);
  }

  if (bedrooms) {
    filter.bedrooms = { $gte: Number(bedrooms) };
  }

  if (amenities) {
    const amenityList = (amenities as string).split(',');
    filter.amenities = { $all: amenityList };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('ownerId', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Property.countDocuments(filter)
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      properties,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalItems: total,
        itemsPerPage: Number(limit)
      }
    }
  });
});

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
export const getProperty = asyncHandler(async (req: Request, res: Response) => {
  const property = await Property.findById(req.params.id)
    .populate('ownerId', 'name email phone avatar');

  if (!property) {
    res.status(404).json({ message: 'Property not found' });
    return;
  }

  res.status(200).json({
    status: 'success',
    data: { property }
  });
});

// @desc    Create new property
// @route   POST /api/properties
// @access  Private (Owner only)
export const createProperty = asyncHandler(async (req: AuthRequest, res: Response) => {
  const propertyData = {
    ...req.body,
    ownerId: req.user!._id
  };

  const property = await Property.create(propertyData);

  res.status(201).json({
    status: 'success',
    message: 'Property created successfully',
    data: { property }
  });
});

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (Owner only)
export const updateProperty = asyncHandler(async (req: AuthRequest, res: Response) => {
  let property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404).json({ message: 'Property not found' });
    return;
  }

  // Check ownership
  if (property.ownerId.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to update this property' });
    return;
  }

  property = await Property.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    status: 'success',
    message: 'Property updated successfully',
    data: { property }
  });
});

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Owner only)
export const deleteProperty = asyncHandler(async (req: AuthRequest, res: Response) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404).json({ message: 'Property not found' });
    return;
  }

  // Check ownership
  if (property.ownerId.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized to delete this property' });
    return;
  }

  await property.deleteOne();

  res.status(200).json({
    status: 'success',
    message: 'Property deleted successfully'
  });
});

// @desc    Get owner's properties
// @route   GET /api/properties/owner/me
// @access  Private (Owner only)
export const getMyProperties = asyncHandler(async (req: AuthRequest, res: Response) => {
  const properties = await Property.find({ ownerId: req.user!._id })
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    data: { properties }
  });
});
