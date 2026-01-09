import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PropertyService } from '../../../services/property.service';
import { BookingService } from '../../../services/booking.service';
import { Property } from '../../../models/property.model';
import { Booking } from '../../../models/booking.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container">
      <header class="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>System overview and management</p>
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
            <mat-icon>book_online</mat-icon>
            <div class="stat-info">
              <span class="value">{{ bookings.length }}</span>
              <span class="label">Total Bookings</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon>pending</mat-icon>
            <div class="stat-info">
              <span class="value">{{ pendingCount }}</span>
              <span class="label">Pending Requests</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon>check_circle</mat-icon>
            <div class="stat-info">
              <span class="value">{{ approvedCount }}</span>
              <span class="label">Approved Bookings</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-tab-group>
        <mat-tab label="All Properties">
          @if (loadingProperties) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else {
            <table mat-table [dataSource]="properties" class="properties-table">
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let property">{{ property.id }}</td>
              </ng-container>

              <ng-container matColumnDef="title">
                <th mat-header-cell *matHeaderCellDef>Title</th>
                <td mat-cell *matCellDef="let property">{{ property.title }}</td>
              </ng-container>

              <ng-container matColumnDef="location">
                <th mat-header-cell *matHeaderCellDef>Location</th>
                <td mat-cell *matCellDef="let property">{{ property.city }}</td>
              </ng-container>

              <ng-container matColumnDef="rent">
                <th mat-header-cell *matHeaderCellDef>Rent</th>
                <td mat-cell *matCellDef="let property">\${{ property.rent | number }}</td>
              </ng-container>

              <ng-container matColumnDef="owner">
                <th mat-header-cell *matHeaderCellDef>Owner</th>
                <td mat-cell *matCellDef="let property">{{ property.ownerName || 'N/A' }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let property">
                  <span class="status-badge" [class.available]="property.isAvailable">
                    {{ property.isAvailable ? 'Available' : 'Unavailable' }}
                  </span>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="propertyColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: propertyColumns;"></tr>
            </table>
          }
        </mat-tab>

        <mat-tab label="All Bookings">
          @if (loadingBookings) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else {
            <table mat-table [dataSource]="bookings" class="bookings-table">
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let booking">{{ booking.id }}</td>
              </ng-container>

              <ng-container matColumnDef="property">
                <th mat-header-cell *matHeaderCellDef>Property</th>
                <td mat-cell *matCellDef="let booking">{{ booking.propertyTitle }}</td>
              </ng-container>

              <ng-container matColumnDef="tenant">
                <th mat-header-cell *matHeaderCellDef>Tenant</th>
                <td mat-cell *matCellDef="let booking">{{ booking.tenantName }}</td>
              </ng-container>

              <ng-container matColumnDef="moveInDate">
                <th mat-header-cell *matHeaderCellDef>Move-in Date</th>
                <td mat-cell *matCellDef="let booking">{{ booking.moveInDate | date:'mediumDate' }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let booking">
                  <span class="status-badge" [ngClass]="booking.status">
                    {{ booking.status | uppercase }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="requestTime">
                <th mat-header-cell *matHeaderCellDef>Requested</th>
                <td mat-cell *matCellDef="let booking">{{ booking.requestTime | date:'medium' }}</td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="bookingColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: bookingColumns;"></tr>
            </table>
          }
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .dashboard-header {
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

    table {
      width: 100%;
      margin-top: 24px;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      background: #ffebee;
      color: #c62828;

      &.available {
        background: #e8f5e9;
        color: #2e7d32;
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
  `]
})
export class AdminDashboardComponent implements OnInit {
  properties: Property[] = [];
  bookings: Booking[] = [];
  loadingProperties = true;
  loadingBookings = true;

  propertyColumns = ['id', 'title', 'location', 'rent', 'owner', 'status'];
  bookingColumns = ['id', 'property', 'tenant', 'moveInDate', 'status', 'requestTime'];

  get pendingCount(): number {
    return this.bookings.filter(b => b.status === 'pending').length;
  }

  get approvedCount(): number {
    return this.bookings.filter(b => b.status === 'approved').length;
  }

  constructor(
    private propertyService: PropertyService,
    private bookingService: BookingService
  ) {}

  ngOnInit(): void {
    this.propertyService.getAllProperties().subscribe({
      next: (properties) => {
        this.properties = properties;
        this.loadingProperties = false;
      },
      error: () => {
        this.loadingProperties = false;
      }
    });

    this.bookingService.getAllBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loadingBookings = false;
      },
      error: () => {
        this.loadingBookings = false;
      }
    });
  }
}
