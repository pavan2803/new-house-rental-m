import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Property, PropertyFilter, CreatePropertyRequest } from '../models/property.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {
  private apiUrl = `${environment.apiUrl}/properties`;

  constructor(private http: HttpClient) {}

  getProperties(filter?: PropertyFilter): Observable<Property[]> {
    let params = new HttpParams();
    
    if (filter) {
      if (filter.location) params = params.set('location', filter.location);
      if (filter.city) params = params.set('city', filter.city);
      if (filter.minRent) params = params.set('minRent', filter.minRent.toString());
      if (filter.maxRent) params = params.set('maxRent', filter.maxRent.toString());
      if (filter.bedrooms) params = params.set('bedrooms', filter.bedrooms.toString());
      if (filter.amenities?.length) params = params.set('amenities', filter.amenities.join(','));
    }
    
    return this.http.get<Property[]>(this.apiUrl, { params });
  }

  getPropertyById(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/${id}`);
  }

  getOwnerProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/owner/my-properties`);
  }

  createProperty(property: CreatePropertyRequest): Observable<Property> {
    return this.http.post<Property>(this.apiUrl, property);
  }

  updateProperty(id: number, property: Partial<CreatePropertyRequest>): Observable<Property> {
    return this.http.put<Property>(`${this.apiUrl}/${id}`, property);
  }

  deleteProperty(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getAllProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/admin/all`);
  }
}
