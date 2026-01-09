import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PropertyService } from '../../../services/property.service';
import { BookingService } from '../../../services/booking.service';
import { Property } from '../../../models/property.model';

@Component({
  selector: 'app-booking-request',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container">
      <div class="booking-container">
        @if (loading) {
          <div class="loading">
            <mat-spinner></mat-spinner>
          </div>
        } @else if (property) {
          <mat-card class="property-summary">
            <img mat-card-image [src]="property.photos[0] || 'assets/placeholder.jpg'" [alt]="property.title">
            <mat-card-content>
              <h3>{{ property.title }}</h3>
              <p class="location">
                <mat-icon>location_on</mat-icon>
                {{ property.location }}, {{ property.city }}
              </p>
              <p class="price">
                <span class="amount">\${{ property.rent | number }}</span>
                <span>/month</span>
              </p>
            </mat-card-content>
          </mat-card>

          <mat-card class="booking-form-card">
            <mat-card-header>
              <mat-card-title>Request Booking</mat-card-title>
              <mat-card-subtitle>Submit your booking request to the property owner</mat-card-subtitle>
            </mat-card-header>

            <mat-card-content>
              <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Preferred Move-in Date</mat-label>
                  <input matInput [matDatepicker]="picker" formControlName="moveInDate" [min]="minDate">
                  <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                  @if (bookingForm.get('moveInDate')?.hasError('required')) {
                    <mat-error>Move-in date is required</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Message to Owner</mat-label>
                  <textarea 
                    matInput 
                    formControlName="message" 
                    rows="6"
                    placeholder="Introduce yourself and explain why you're interested in this property...">
                  </textarea>
                  @if (bookingForm.get('message')?.hasError('required')) {
                    <mat-error>Message is required</mat-error>
                  }
                  @if (bookingForm.get('message')?.hasError('minlength')) {
                    <mat-error>Message must be at least 20 characters</mat-error>
                  }
                </mat-form-field>

                <div class="form-actions">
                  <a mat-stroked-button [routerLink]="['/properties', property.id]">
                    Cancel
                  </a>
                  <button mat-raised-button color="primary" type="submit" [disabled]="submitting">
                    @if (submitting) {
                      <mat-spinner diameter="20"></mat-spinner>
                    } @else {
                      Submit Request
                    }
                  </button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [`
    .booking-container {
      display: grid;
      grid-template-columns: 350px 1fr;
      gap: 32px;
      padding: 40px 0;
      max-width: 900px;
      margin: 0 auto;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .loading {
      grid-column: 1 / -1;
      display: flex;
      justify-content: center;
      padding: 80px 0;
    }

    .property-summary {
      height: fit-content;
      position: sticky;
      top: 84px;

      img {
        height: 200px;
        object-fit: cover;
      }

      mat-card-content {
        padding: 16px;
      }

      h3 {
        font-size: 18px;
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

      .price {
        margin-top: 16px;

        .amount {
          font-size: 24px;
          font-weight: 500;
          color: #3f51b5;
        }

        span:last-child {
          color: #666;
        }
      }
    }

    .booking-form-card {
      mat-card-header {
        margin-bottom: 24px;
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 16px;
      }
    }
  `]
})
export class BookingRequestComponent implements OnInit {
  property: Property | null = null;
  loading = true;
  submitting = false;
  bookingForm: FormGroup;
  minDate = new Date();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private propertyService: PropertyService,
    private bookingService: BookingService,
    private snackBar: MatSnackBar
  ) {
    this.bookingForm = this.fb.group({
      moveInDate: ['', [Validators.required]],
      message: ['', [Validators.required, Validators.minLength(20)]]
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.propertyService.getPropertyById(id).subscribe({
      next: (property) => {
        this.property = property;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.bookingForm.invalid || !this.property) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.bookingForm.value;

    this.bookingService.createBooking({
      propertyId: this.property.id,
      moveInDate: formValue.moveInDate.toISOString().split('T')[0],
      message: formValue.message
    }).subscribe({
      next: () => {
        this.snackBar.open('Booking request submitted successfully!', 'Close', {
          duration: 5000,
          panelClass: 'success-snackbar'
        });
        this.router.navigate(['/tenant/bookings']);
      },
      error: (error) => {
        this.submitting = false;
        this.snackBar.open(error.error?.message || 'Failed to submit booking request', 'Close', {
          duration: 5000,
          panelClass: 'error-snackbar'
        });
      }
    });
  }
}
