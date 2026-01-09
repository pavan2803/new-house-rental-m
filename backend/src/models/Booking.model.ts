import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'pending' | 'approved' | 'rejected';

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  status: BookingStatus;
  message: string;
  moveInDate: Date;
  duration: number; // in months
  requestTime: Date;
  responseTime?: Date;
  ownerNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Property ID is required']
    },
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Tenant ID is required']
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    message: {
      type: String,
      required: [true, 'Booking message is required'],
      maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    moveInDate: {
      type: Date,
      required: [true, 'Move-in date is required']
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 month']
    },
    requestTime: {
      type: Date,
      default: Date.now
    },
    responseTime: {
      type: Date
    },
    ownerNotes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters']
    }
  },
  {
    timestamps: true
  }
);

// Index for query optimization
bookingSchema.index({ propertyId: 1, status: 1 });
bookingSchema.index({ tenantId: 1, status: 1 });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
