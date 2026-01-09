import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PropertyService } from '../../../services/property.service';
import { BookingService } from '../../../services/booking.service';
import { AuthService } from '../../../services/auth.service';
import { Property } from '../../../models/property.model';
import { Booking } from '../../../models/booking.model';
import { AddPropertyDialogComponent } from '../add-property-dialog/add-property-dialog.component';

@Component({
  selector: 'app-owner-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container">
      <header class="dashboard-header">
        <div>
          <h1>Owner Dashboard</h1>
          <p>Welcome back, {{ authService.currentUser()?.name }}</p>
        </div>
        <button mat-raised-button color="primary" (click)="openAddPropertyDialog()">
          <mat-icon>add</mat-icon>
          Add Property
        </button>
      </header>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon>home</mat-icon>
            <div class="stat-info">
              <span class="value">{{ properties.length }}</span>
              <span class="label">Total Properties</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon>pending_actions</mat-icon>
            <div class="stat-info">
              <span class="value">{{ pendingBookings.length }}</span>
              <span class="label">Pending Requests</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon>check_circle</mat-icon>
            <div class="stat-info">
              <span class="value">{{ approvedBookings.length }}</span>
              <span class="label">Approved Bookings</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-tab-group>
        <mat-tab label="My Properties">
          @if (loadingProperties) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else if (properties.length === 0) {
            <div class="empty-state">
              <mat-icon>home</mat-icon>
              <h3>No properties yet</h3>
              <p>Start by adding your first property listing</p>
              <button mat-raised-button color="primary" (click)="openAddPropertyDialog()">
                Add Property
              </button>
            </div>
          } @else {
            <div class="property-grid">
              @for (property of properties; track property.id) {
                <mat-card class="property-card">
                  <img mat-card-image [src]="property.photos[0] || 'assets/placeholder.jpg'" [alt]="property.title">
                  <mat-card-content>
                    <h3>{{ property.title }}</h3>
                    <p class="location">{{ property.location }}, {{ property.city }}</p>
                    <p class="price">\${{ property.rent | number }}/month</p>
                    <div class="property-status" [class.available]="property.isAvailable">
                      {{ property.isAvailable ? 'Available' : 'Unavailable' }}
                    </div>
                  </mat-card-content>
                  <mat-card-actions>
                    <button mat-button color="primary">
                      <mat-icon>edit</mat-icon>
                      Edit
                    </button>
                    <button mat-button color="warn" (click)="deleteProperty(property.id)">
                      <mat-icon>delete</mat-icon>
                      Delete
                    </button>
                  </mat-card-actions>
                </mat-card>
              }
            </div>
          }
        </mat-tab>

        <mat-tab label="Booking Requests">
          @if (loadingBookings) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else if (bookings.length === 0) {
            <div class="empty-state">
              <mat-icon>inbox</mat-icon>
              <h3>No booking requests</h3>
              <p>Booking requests from tenants will appear here</p>
            </div>
          } @else {
            <div class="bookings-list">
              @for (booking of bookings; track booking.id) {
                <mat-card class="booking-card">
                  <mat-card-content>
                    <div class="booking-header">
                      <div class="property-info">
                        <h3>{{ booking.propertyTitle }}</h3>
                        <p>{{ booking.propertyLocation }}</p>
                      </div>
                      <span class="status-badge" [ngClass]="booking.status">
                        {{ booking.status | uppercase }}
                      </span>
                    </div>

                    <div class="tenant-info">
                      <mat-icon>person</mat-icon>
                      <div>
                        <strong>{{ booking.tenantName }}</strong>
                        <span>{{ booking.tenantEmail }}</span>
                        @if (booking.tenantPhone) {
                          <span>{{ booking.tenantPhone }}</span>
                        }
                      </div>
                    </div>

                    <div class="booking-details">
                      <div>
                        <mat-icon>calendar_today</mat-icon>
                        <span>Move-in: {{ booking.moveInDate | date:'mediumDate' }}</span>
                      </div>
                      <div>
                        <mat-icon>schedule</mat-icon>
                        <span>Requested: {{ booking.requestTime | date:'medium' }}</span>
                      </div>
                    </div>

                    <div class="message">
                      <strong>Message:</strong>
                      <p>{{ booking.message }}</p>
                    </div>

                    @if (booking.status === 'pending') {
                      <div class="booking-actions">
                        <button mat-raised-button color="primary" (click)="updateBookingStatus(booking.id, 'approved')">
                          <mat-icon>check</mat-icon>
                          Approve
                        </button>
                        <button mat-raised-button color="warn" (click)="updateBookingStatus(booking.id, 'rejected')">
                          <mat-icon>close</mat-icon>
                          Reject
                        </button>
                      </div>
                    }
                  </mat-card-content>
                </mat-card>
              }
            </div>
          }
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 32px 0;

      h1 {
        font-size: 32px;
        font-weight: 300;
        margin-bottom: 4px;
      }

      p {
        color: #666;
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .stat-card {
      mat-card-content {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 24px;

        mat-icon {
          font-size: 40px;
          height: 40px;
          width: 40px;
          color: #3f51b5;
        }

        .stat-info {
          .value {
            display: block;
            font-size: 28px;
            font-weight: 500;
          }

          .label {
            color: #666;
            font-size: 14px;
          }
        }
      }
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px 0;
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

    .property-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
      padding: 24px 0;
    }

    .property-card {
      img {
        height: 160px;
        object-fit: cover;
      }

      mat-card-content {
        padding: 16px;

        h3 {
          font-size: 16px;
          margin-bottom: 4px;
        }

        .location {
          color: #666;
          font-size: 14px;
          margin-bottom: 8px;
        }

        .price {
          font-size: 18px;
          font-weight: 500;
          color: #3f51b5;
        }

        .property-status {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 11px;
          margin-top: 8px;
          background: #ffebee;
          color: #c62828;

          &.available {
            background: #e8f5e9;
            color: #2e7d32;
          }
        }
      }

      mat-card-actions {
        padding: 8px 16px;
        border-top: 1px solid #eee;
      }
    }

    .bookings-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 24px 0;
    }

    .booking-card {
      mat-card-content {
        padding: 20px;
      }

      .booking-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 16px;

        h3 {
          font-size: 18px;
          margin-bottom: 4px;
        }

        p {
          color: #666;
          font-size: 14px;
        }
      }

      .tenant-info {
        display: flex;
        gap: 12px;
        padding: 12px;
        background: #f5f5f5;
        border-radius: 8px;
        margin-bottom: 16px;

        mat-icon {
          color: #3f51b5;
        }

        div {
          display: flex;
          flex-direction: column;
          gap: 2px;

          span {
            font-size: 14px;
            color: #666;
          }
        }
      }

      .booking-details {
        display: flex;
        gap: 24px;
        margin-bottom: 16px;

        > div {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #666;
          font-size: 14px;

          mat-icon {
            font-size: 18px;
            height: 18px;
            width: 18px;
          }
        }
      }

      .message {
        padding: 12px;
        background: #fafafa;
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

      .booking-actions {
        display: flex;
        gap: 12px;
      }
    }
  `]
})
export class OwnerDashboardComponent implements OnInit {
  properties: Property[] = [];
  bookings: Booking[] = [];
  loadingProperties = true;
  loadingBookings = true;

  get pendingBookings(): Booking[] {
    return this.bookings.filter(b => b.status === 'pending');
  }

  get approvedBookings(): Booking[] {
    return this.bookings.filter(b => b.status === 'approved');
  }

  constructor(
    private propertyService: PropertyService,
    private bookingService: BookingService,
    public authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProperties();
    this.loadBookings();
  }

  loadProperties(): void {
    this.propertyService.getOwnerProperties().subscribe({
      next: (properties) => {
        this.properties = properties;
        this.loadingProperties = false;
      },
      error: () => {
        this.loadingProperties = false;
      }
    });
  }

  loadBookings(): void {
    this.bookingService.getOwnerBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loadingBookings = false;
      },
      error: () => {
        this.loadingBookings = false;
      }
    });
  }

  openAddPropertyDialog(): void {
    const dialogRef = this.dialog.open(AddPropertyDialogComponent, {
      width: '600px',
      maxHeight: '90vh'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadProperties();
      }
    });
  }

  deleteProperty(id: number): void {
    if (confirm('Are you sure you want to delete this property?')) {
      this.propertyService.deleteProperty(id).subscribe({
        next: () => {
          this.snackBar.open('Property deleted successfully', 'Close', { duration: 3000 });
          this.loadProperties();
        },
        error: () => {
          this.snackBar.open('Failed to delete property', 'Close', { duration: 3000 });
        }
      });
    }
  }

  updateBookingStatus(id: number, status: 'approved' | 'rejected'): void {
    this.bookingService.updateBookingStatus(id, { status }).subscribe({
      next: () => {
        this.snackBar.open(`Booking ${status} successfully`, 'Close', {
          duration: 3000,
          panelClass: status === 'approved' ? 'success-snackbar' : ''
        });
        this.loadBookings();
      },
      error: () => {
        this.snackBar.open('Failed to update booking status', 'Close', { duration: 3000 });
      }
    });
  }
}
