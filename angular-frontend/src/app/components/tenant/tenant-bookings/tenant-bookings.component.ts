import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BookingService } from '../../../services/booking.service';
import { Booking } from '../../../models/booking.model';

@Component({
  selector: 'app-tenant-bookings',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container">
      <header class="page-header">
        <h1>My Booking Requests</h1>
        <p>Track the status of your property booking requests</p>
      </header>

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else if (bookings.length === 0) {
        <div class="empty-state">
          <mat-icon>inbox</mat-icon>
          <h3>No booking requests yet</h3>
          <p>Browse properties and submit your first booking request</p>
          <a mat-raised-button color="primary" routerLink="/properties">
            Browse Properties
          </a>
        </div>
      } @else {
        <div class="bookings-grid">
          @for (booking of bookings; track booking.id) {
            <mat-card class="booking-card">
              <mat-card-content>
                <div class="booking-header">
                  <div>
                    <h3>{{ booking.propertyTitle }}</h3>
                    <p class="location">
                      <mat-icon>location_on</mat-icon>
                      {{ booking.propertyLocation }}
                    </p>
                  </div>
                  <span class="status-badge" [ngClass]="booking.status">
                    @switch (booking.status) {
                      @case ('pending') {
                        <mat-icon>hourglass_empty</mat-icon>
                      }
                      @case ('approved') {
                        <mat-icon>check_circle</mat-icon>
                      }
                      @case ('rejected') {
                        <mat-icon>cancel</mat-icon>
                      }
                    }
                    {{ booking.status | uppercase }}
                  </span>
                </div>

                <div class="booking-details">
                  <div class="detail">
                    <mat-icon>calendar_today</mat-icon>
                    <div>
                      <span class="label">Move-in Date</span>
                      <span class="value">{{ booking.moveInDate | date:'mediumDate' }}</span>
                    </div>
                  </div>
                  <div class="detail">
                    <mat-icon>schedule</mat-icon>
                    <div>
                      <span class="label">Requested On</span>
                      <span class="value">{{ booking.requestTime | date:'medium' }}</span>
                    </div>
                  </div>
                </div>

                <div class="message-section">
                  <strong>Your Message:</strong>
                  <p>{{ booking.message }}</p>
                </div>

                @if (booking.status === 'approved') {
                  <div class="approved-message">
                    <mat-icon>celebration</mat-icon>
                    <div>
                      <strong>Congratulations!</strong>
                      <p>Your booking request has been approved. The property owner will contact you soon.</p>
                    </div>
                  </div>
                }

                @if (booking.status === 'rejected') {
                  <div class="rejected-message">
                    <mat-icon>info</mat-icon>
                    <div>
                      <strong>Request Declined</strong>
                      <p>Unfortunately, your booking request was not approved. Consider browsing other available properties.</p>
                    </div>
                  </div>
                }
              </mat-card-content>

              <mat-card-actions>
                <a mat-button color="primary" [routerLink]="['/properties', booking.propertyId]">
                  View Property
                </a>
              </mat-card-actions>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header {
      text-align: center;
      padding: 40px 0;

      h1 {
        font-size: 32px;
        font-weight: 300;
        margin-bottom: 8px;
      }

      p {
        color: #666;
      }
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 80px 0;
    }

    .empty-state {
      text-align: center;
      padding: 80px 20px;

      mat-icon {
        font-size: 64px;
        height: 64px;
        width: 64px;
        color: #ccc;
      }

      h3 {
        margin-top: 16px;
        color: #666;
      }

      p {
        color: #999;
        margin-bottom: 24px;
      }
    }

    .bookings-grid {
      display: grid;
      gap: 24px;
      padding-bottom: 40px;
    }

    .booking-card {
      mat-card-content {
        padding: 24px;
      }

      .booking-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 20px;

        h3 {
          font-size: 20px;
          margin-bottom: 8px;
        }

        .location {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #666;
          font-size: 14px;

          mat-icon {
            font-size: 16px;
            height: 16px;
            width: 16px;
          }
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;

          mat-icon {
            font-size: 16px;
            height: 16px;
            width: 16px;
          }

          &.pending {
            background: #fff3e0;
            color: #e65100;
          }

          &.approved {
            background: #e8f5e9;
            color: #2e7d32;
          }

          &.rejected {
            background: #ffebee;
            color: #c62828;
          }
        }
      }

      .booking-details {
        display: flex;
        gap: 32px;
        margin-bottom: 20px;

        .detail {
          display: flex;
          align-items: center;
          gap: 12px;

          mat-icon {
            color: #3f51b5;
          }

          .label {
            display: block;
            font-size: 12px;
            color: #666;
          }

          .value {
            font-weight: 500;
          }
        }
      }

      .message-section {
        padding: 16px;
        background: #f5f5f5;
        border-radius: 8px;
        margin-bottom: 16px;

        strong {
          font-size: 14px;
        }

        p {
          margin-top: 8px;
          color: #666;
          line-height: 1.6;
        }
      }

      .approved-message, .rejected-message {
        display: flex;
        gap: 12px;
        padding: 16px;
        border-radius: 8px;

        mat-icon {
          flex-shrink: 0;
        }

        strong {
          display: block;
          margin-bottom: 4px;
        }

        p {
          font-size: 14px;
          color: inherit;
          opacity: 0.9;
        }
      }

      .approved-message {
        background: #e8f5e9;
        color: #2e7d32;
      }

      .rejected-message {
        background: #fff3e0;
        color: #e65100;
      }

      mat-card-actions {
        padding: 16px 24px;
        border-top: 1px solid #eee;
      }
    }
  `]
})
export class TenantBookingsComponent implements OnInit {
  bookings: Booking[] = [];
  loading = true;

  constructor(private bookingService: BookingService) {}

  ngOnInit(): void {
    this.bookingService.getTenantBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
