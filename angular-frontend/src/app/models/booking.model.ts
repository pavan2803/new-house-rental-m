export type BookingStatus = 'pending' | 'approved' | 'rejected';

export interface Booking {
  id: number;
  propertyId: number;
  propertyTitle?: string;
  propertyLocation?: string;
  tenantId: number;
  tenantName?: string;
  tenantEmail?: string;
  tenantPhone?: string;
  status: BookingStatus;
  message: string;
  moveInDate: Date;
  requestTime: Date;
}

export interface CreateBookingRequest {
  propertyId: number;
  message: string;
  moveInDate: string;
}

export interface UpdateBookingStatusRequest {
  status: BookingStatus;
}
