import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ReviewService } from '../../../services/review.service';

@Component({
  selector: 'app-add-review-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Write a Review</h2>
    <mat-dialog-content>
      <form [formGroup]="reviewForm">
        <div class="rating-input">
          <label>Your Rating</label>
          <div class="stars-input">
            @for (star of [1,2,3,4,5]; track star) {
              <button 
                type="button" 
                mat-icon-button 
                (click)="setRating(star)"
                (mouseenter)="hoverRating = star"
                (mouseleave)="hoverRating = 0">
                <mat-icon [class.filled]="star <= (hoverRating || selectedRating)">
                  {{ star <= (hoverRating || selectedRating) ? 'star' : 'star_border' }}
                </mat-icon>
              </button>
            }
          </div>
          @if (reviewForm.get('rating')?.touched && reviewForm.get('rating')?.invalid) {
            <mat-error>Please select a rating</mat-error>
          }
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Your Review</mat-label>
          <textarea 
            matInput 
            formControlName="comment" 
            rows="5"
            placeholder="Share your experience with this property...">
          </textarea>
          @if (reviewForm.get('comment')?.hasError('required')) {
            <mat-error>Review is required</mat-error>
          }
          @if (reviewForm.get('comment')?.hasError('minlength')) {
            <mat-error>Review must be at least 10 characters</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        [disabled]="reviewForm.invalid || submitting"
        (click)="onSubmit()">
        {{ submitting ? 'Submitting...' : 'Submit Review' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .rating-input {
      margin-bottom: 1rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
      }
    }

    .stars-input {
      display: flex;

      button {
        padding: 0;

        mat-icon {
          font-size: 32px;
          width: 32px;
          height: 32px;
          color: #ddd;
          transition: color 0.2s;

          &.filled {
            color: #ffc107;
          }
        }

        &:hover mat-icon {
          color: #ffc107;
        }
      }
    }

    .full-width {
      width: 100%;
    }

    mat-dialog-content {
      min-width: 400px;
    }
  `]
})
export class AddReviewDialogComponent {
  reviewForm: FormGroup;
  selectedRating = 0;
  hoverRating = 0;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private reviewService: ReviewService,
    private dialogRef: MatDialogRef<AddReviewDialogComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: { propertyId: number }
  ) {
    this.reviewForm = this.fb.group({
      rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  setRating(rating: number): void {
    this.selectedRating = rating;
    this.reviewForm.patchValue({ rating });
  }

  onSubmit(): void {
    if (this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const { rating, comment } = this.reviewForm.value;

    this.reviewService.createReview({
      propertyId: this.data.propertyId,
      rating,
      comment
    }).subscribe({
      next: () => {
        this.snackBar.open('Review submitted successfully!', 'Close', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Failed to submit review', 'Close', { duration: 3000 });
        this.submitting = false;
      }
    });
  }
}
