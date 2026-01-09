export interface Property {
  id: number;
  ownerId: number;
  ownerName?: string;
  title: string;
  description: string;
  rent: number;
  location: string;
  city: string;
  amenities: string[];
  photos: string[];
  bedrooms: number;
  bathrooms: number;
  area: number;
  isAvailable: boolean;
  createdAt: Date;
}

export interface PropertyFilter {
  location?: string;
  city?: string;
  minRent?: number;
  maxRent?: number;
  bedrooms?: number;
  amenities?: string[];
}

export interface CreatePropertyRequest {
  title: string;
  description: string;
  rent: number;
  location: string;
  city: string;
  amenities: string[];
  photos: string[];
  bedrooms: number;
  bathrooms: number;
  area: number;
}
