import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking, CreateBookingRequest, UpdateBookingStatusRequest } from '../models/booking.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private apiUrl = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) {}

  createBooking(booking: CreateBookingRequest): Observable<Booking> {
    return this.http.post<Booking>(this.apiUrl, booking);
  }

  getTenantBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/tenant/my-bookings`);
  }

  getOwnerBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/owner/requests`);
  }

  updateBookingStatus(id: number, status: UpdateBookingStatusRequest): Observable<Booking> {
    return this.http.patch<Booking>(`${this.apiUrl}/${id}/status`, status);
  }

  getBookingById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.apiUrl}/${id}`);
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/admin/all`);
  }
}
