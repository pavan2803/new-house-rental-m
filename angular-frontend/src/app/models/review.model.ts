export interface Review {
  id: number;
  propertyId: number;
  propertyTitle?: string;
  propertyLocation?: string;
  tenantId: number;
  tenantName?: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface CreateReviewRequest {
  propertyId: number;
  rating: number;
  comment: string;
}

export interface PropertyRating {
  averageRating: number | null;
  totalReviews: number;
}
