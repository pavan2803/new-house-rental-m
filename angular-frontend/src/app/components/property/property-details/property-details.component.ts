import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { PropertyService } from '../../../services/property.service';
import { AuthService } from '../../../services/auth.service';
import { BookingService } from '../../../services/booking.service';
import { Property } from '../../../models/property.model';
import { ReviewListComponent } from '../../review/review-list/review-list.component';

@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    ReviewListComponent
  ],
  template: `
    @if (loading) {
      <div class="loading">
        <mat-spinner></mat-spinner>
      </div>
    } @else if (property) {
      <div class="container">
        <div class="property-header">
          <a mat-button routerLink="/properties">
            <mat-icon>arrow_back</mat-icon>
            Back to Properties
          </a>
        </div>

        <div class="property-content">
          <div class="gallery">
            <div class="main-image">
              <img [src]="property.photos[selectedImageIndex] || 'assets/placeholder.jpg'" [alt]="property.title">
              
              @if (property.photos.length > 1) {
                <button mat-icon-button class="nav-btn prev" (click)="previousImage()">
                  <mat-icon>chevron_left</mat-icon>
                </button>
                <button mat-icon-button class="nav-btn next" (click)="nextImage()">
                  <mat-icon>chevron_right</mat-icon>
                </button>
              }

              <div class="image-counter">
                {{ selectedImageIndex + 1 }} / {{ property.photos.length }}
              </div>
            </div>

            @if (property.photos.length > 1) {
              <div class="thumbnails">
                @for (photo of property.photos; track photo; let i = $index) {
                  <img 
                    [src]="photo" 
                    [alt]="'Photo ' + (i + 1)"
                    [class.active]="i === selectedImageIndex"
                    (click)="selectedImageIndex = i">
                }
              </div>
            }
          </div>

          <div class="details">
            <div class="status-badge" [class.available]="property.isAvailable">
              {{ property.isAvailable ? 'Available' : 'Unavailable' }}
            </div>

            <h1>{{ property.title }}</h1>

            <div class="location">
              <mat-icon>location_on</mat-icon>
              <span>{{ property.location }}, {{ property.city }}</span>
            </div>

            <div class="price-box">
              <span class="price">\${{ property.rent | number }}</span>
              <span class="period">/month</span>
            </div>

            <mat-divider></mat-divider>

            <div class="features">
              <div class="feature">
                <mat-icon>bed</mat-icon>
                <div>
                  <span class="value">{{ property.bedrooms === 0 ? 'Studio' : property.bedrooms }}</span>
                  <span class="label">{{ property.bedrooms === 0 ? '' : 'Bedrooms' }}</span>
                </div>
              </div>
              <div class="feature">
                <mat-icon>bathtub</mat-icon>
                <div>
                  <span class="value">{{ property.bathrooms }}</span>
                  <span class="label">Bathrooms</span>
                </div>
              </div>
              <div class="feature">
                <mat-icon>square_foot</mat-icon>
                <div>
                  <span class="value">{{ property.area }}</span>
                  <span class="label">sqft</span>
                </div>
              </div>
            </div>

            <mat-divider></mat-divider>

            <div class="section">
              <h3>Description</h3>
              <p>{{ property.description }}</p>
            </div>

            <div class="section">
              <h3>Amenities</h3>
              <div class="amenities">
                @for (amenity of property.amenities; track amenity) {
                  <mat-chip>
                    <mat-icon matChipAvatar>check_circle</mat-icon>
                    {{ amenity }}
                  </mat-chip>
                }
              </div>
            </div>

            <div class="actions">
              @if (authService.isLoggedIn() && authService.userRole() === 'tenant' && property.isAvailable) {
                <a mat-raised-button color="primary" [routerLink]="['/properties', property.id, 'book']" class="book-btn">
                  <mat-icon>calendar_today</mat-icon>
                  Request Booking
                </a>
              } @else if (!authService.isLoggedIn()) {
                <a mat-raised-button color="primary" routerLink="/login" class="book-btn">
                  <mat-icon>login</mat-icon>
                  Sign in to Book
                </a>
              } @else if (!property.isAvailable) {
                <button mat-raised-button disabled class="book-btn">
                  Property Not Available
                </button>
              }
            </div>

            <mat-divider></mat-divider>

            <!-- Reviews Section -->
            <app-review-list 
              [propertyId]="property.id" 
              [hasApprovedBooking]="hasApprovedBooking">
            </app-review-list>
          </div>
        </div>
      </div>
    } @else {
      <div class="not-found">
        <mat-icon>error_outline</mat-icon>
        <h2>Property Not Found</h2>
        <a mat-raised-button color="primary" routerLink="/properties">Browse Properties</a>
      </div>
    }
  `,
  styles: [`
    .loading, .not-found {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      gap: 16px;

      mat-icon {
        font-size: 64px;
        height: 64px;
        width: 64px;
        color: #ccc;
      }
    }

    .property-header {
      padding: 20px 0;
    }

    .property-content {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 40px;
      padding-bottom: 60px;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .gallery {
      .main-image {
        position: relative;
        border-radius: 12px;
        overflow: hidden;
        background: #f5f5f5;

        img {
          width: 100%;
          height: 400px;
          object-fit: cover;
        }

        .nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.9);

          &.prev { left: 16px; }
          &.next { right: 16px; }
        }

        .image-counter {
          position: absolute;
          bottom: 16px;
          right: 16px;
          background: rgba(0,0,0,0.7);
          color: white;
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 14px;
        }
      }

      .thumbnails {
        display: flex;
        gap: 8px;
        margin-top: 12px;
        overflow-x: auto;
        padding: 4px;

        img {
          width: 80px;
          height: 60px;
          object-fit: cover;
          border-radius: 8px;
          cursor: pointer;
          opacity: 0.6;
          transition: opacity 0.2s;

          &:hover, &.active {
            opacity: 1;
          }

          &.active {
            outline: 2px solid #3f51b5;
          }
        }
      }
    }

    .details {
      .status-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 16px;
        font-size: 12px;
        font-weight: 500;
        background: #ffebee;
        color: #c62828;
        margin-bottom: 16px;

        &.available {
          background: #e8f5e9;
          color: #2e7d32;
        }
      }

      h1 {
        font-size: 28px;
        font-weight: 400;
        margin-bottom: 12px;
      }

      .location {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #666;
        margin-bottom: 24px;
      }

      .price-box {
        margin-bottom: 24px;

        .price {
          font-size: 32px;
          font-weight: 500;
          color: #3f51b5;
        }

        .period {
          color: #666;
        }
      }

      mat-divider {
        margin: 24px 0;
      }

      .features {
        display: flex;
        gap: 32px;

        .feature {
          display: flex;
          align-items: center;
          gap: 12px;

          mat-icon {
            color: #3f51b5;
            font-size: 28px;
            height: 28px;
            width: 28px;
          }

          .value {
            font-size: 20px;
            font-weight: 500;
            display: block;
          }

          .label {
            color: #666;
            font-size: 14px;
          }
        }
      }

      .section {
        h3 {
          font-size: 18px;
          margin-bottom: 12px;
        }

        p {
          color: #666;
          line-height: 1.7;
        }
      }

      .amenities {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .actions {
        margin-top: 32px;

        .book-btn {
          width: 100%;
          padding: 16px;
          font-size: 16px;
        }
      }
    }
  `]
})
export class PropertyDetailsComponent implements OnInit {
  property: Property | null = null;
  loading = true;
  selectedImageIndex = 0;
  hasApprovedBooking = false;

  constructor(
    private route: ActivatedRoute,
    private propertyService: PropertyService,
    private bookingService: BookingService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.propertyService.getPropertyById(id).subscribe({
      next: (property) => {
        this.property = property;
        this.loading = false;
        this.checkApprovedBooking(id);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  checkApprovedBooking(propertyId: number): void {
    if (this.authService.isLoggedIn() && this.authService.userRole() === 'tenant') {
      this.bookingService.getTenantBookings().subscribe({
        next: (bookings) => {
          this.hasApprovedBooking = bookings.some(
            b => b.propertyId === propertyId && b.status === 'approved'
          );
        }
      });
    }
  }

  previousImage(): void {
    if (this.property) {
      this.selectedImageIndex = this.selectedImageIndex === 0 
        ? this.property.photos.length - 1 
        : this.selectedImageIndex - 1;
    }
  }

  nextImage(): void {
    if (this.property) {
      this.selectedImageIndex = (this.selectedImageIndex + 1) % this.property.photos.length;
    }
  }
}
