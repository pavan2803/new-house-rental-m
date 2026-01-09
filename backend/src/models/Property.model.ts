import mongoose, { Document, Schema } from 'mongoose';

export interface IProperty extends Document {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  rent: number;
  location: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  amenities: string[];
  photos: string[];
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const propertySchema = new Schema<IProperty>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required']
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    rent: {
      type: Number,
      required: [true, 'Rent amount is required'],
      min: [1, 'Rent must be greater than zero']
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    bedrooms: {
      type: Number,
      required: true,
      min: 0,
      default: 1
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    area: {
      type: Number,
      required: true,
      min: 1
    },
    amenities: [{
      type: String,
      trim: true
    }],
    photos: [{
      type: String
    }],
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Index for search optimization
propertySchema.index({ location: 1, rent: 1, isAvailable: 1 });
propertySchema.index({ ownerId: 1 });

export const Property = mongoose.model<IProperty>('Property', propertySchema);
