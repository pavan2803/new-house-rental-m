import { Component, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ReviewService } from '../../../services/review.service';
import { AuthService } from '../../../services/auth.service';
import { Review, PropertyRating } from '../../../models/review.model';
import { AddReviewDialogComponent } from '../add-review-dialog/add-review-dialog.component';

@Component({
  selector: 'app-review-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="reviews-section">
      <div class="reviews-header">
        <h3>Reviews & Ratings</h3>
        @if (rating()) {
          <div class="overall-rating">
            <div class="stars">
              @for (star of [1,2,3,4,5]; track star) {
                <mat-icon [class.filled]="star <= (rating()?.averageRating || 0)">
                  {{ star <= (rating()?.averageRating || 0) ? 'star' : 'star_border' }}
                </mat-icon>
              }
            </div>
            <span class="rating-text">
              {{ rating()?.averageRating?.toFixed(1) || 'No ratings' }} 
              ({{ rating()?.totalReviews || 0 }} reviews)
            </span>
          </div>
        }
      </div>

      @if (canReview()) {
        <button mat-raised-button color="primary" (click)="openReviewDialog()" class="add-review-btn">
          <mat-icon>rate_review</mat-icon>
          Write a Review
        </button>
      }

      @if (loading()) {
        <div class="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (reviews().length === 0) {
        <div class="no-reviews">
          <mat-icon>reviews</mat-icon>
          <p>No reviews yet. Be the first to review!</p>
        </div>
      } @else {
        <div class="reviews-list">
          @for (review of reviews(); track review.id) {
            <mat-card class="review-card">
              <mat-card-header>
                <mat-icon mat-card-avatar>account_circle</mat-icon>
                <mat-card-title>{{ review.tenantName }}</mat-card-title>
                <mat-card-subtitle>
                  <div class="review-meta">
                    <div class="stars small">
                      @for (star of [1,2,3,4,5]; track star) {
                        <mat-icon [class.filled]="star <= review.rating">
                          {{ star <= review.rating ? 'star' : 'star_border' }}
                        </mat-icon>
                      }
                    </div>
                    <span class="date">{{ review.createdAt | date:'mediumDate' }}</span>
                  </div>
                </mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <p>{{ review.comment }}</p>
              </mat-card-content>
              @if (isOwnReview(review)) {
                <mat-card-actions align="end">
                  <button mat-button color="warn" (click)="deleteReview(review)">
                    <mat-icon>delete</mat-icon>
                    Delete
                  </button>
                </mat-card-actions>
              }
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .reviews-section {
      margin-top: 2rem;
    }

    .reviews-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      flex-wrap: wrap;
      gap: 1rem;

      h3 {
        margin: 0;
        font-size: 1.5rem;
      }
    }

    .overall-rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .stars {
      display: flex;
      color: #ffc107;

      mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      &.small mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      mat-icon.filled {
        color: #ffc107;
      }

      mat-icon:not(.filled) {
        color: #ddd;
      }
    }

    .rating-text {
      color: #666;
      font-size: 0.9rem;
    }

    .add-review-btn {
      margin-bottom: 1rem;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 2rem;
    }

    .no-reviews {
      text-align: center;
      padding: 3rem;
      color: #666;

      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 1rem;
      }
    }

    .reviews-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .review-card {
      mat-icon[mat-card-avatar] {
        font-size: 40px;
        width: 40px;
        height: 40px;
        color: #666;
      }
    }

    .review-meta {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .date {
      color: #999;
      font-size: 0.85rem;
    }
  `]
})
export class ReviewListComponent implements OnInit {
  @Input() propertyId!: number;
  @Input() hasApprovedBooking = false;

  reviews = signal<Review[]>([]);
  rating = signal<PropertyRating | null>(null);
  loading = signal(true);
  canReview = signal(false);

  constructor(
    private reviewService: ReviewService,
    public authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadReviews();
    this.checkCanReview();
  }

  loadReviews(): void {
    this.loading.set(true);
    
    this.reviewService.getPropertyReviews(this.propertyId).subscribe({
      next: (reviews) => {
        this.reviews.set(reviews);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.reviewService.getPropertyRating(this.propertyId).subscribe({
      next: (rating) => this.rating.set(rating)
    });
  }

  checkCanReview(): void {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'tenant' || !this.hasApprovedBooking) {
      this.canReview.set(false);
      return;
    }

    // Check if already reviewed
    const alreadyReviewed = this.reviews().some(r => r.tenantId === user.id);
    this.canReview.set(!alreadyReviewed);
  }

  isOwnReview(review: Review): boolean {
    const user = this.authService.currentUser();
    return user?.id === review.tenantId;
  }

  openReviewDialog(): void {
    const dialogRef = this.dialog.open(AddReviewDialogComponent, {
      width: '500px',
      data: { propertyId: this.propertyId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadReviews();
        this.canReview.set(false);
      }
    });
  }

  deleteReview(review: Review): void {
    if (confirm('Are you sure you want to delete this review?')) {
      this.reviewService.deleteReview(review.id).subscribe({
        next: () => {
          this.snackBar.open('Review deleted', 'Close', { duration: 3000 });
          this.loadReviews();
          this.canReview.set(true);
        },
        error: () => {
          this.snackBar.open('Failed to delete review', 'Close', { duration: 3000 });
        }
      });
    }
  }
}
