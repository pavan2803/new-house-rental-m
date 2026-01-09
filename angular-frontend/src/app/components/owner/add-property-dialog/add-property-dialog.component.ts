import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PropertyService } from '../../../services/property.service';

@Component({
  selector: 'app-add-property-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Add New Property</h2>

    <mat-dialog-content>
      <form [formGroup]="propertyForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Property Title</mat-label>
          <input matInput formControlName="title" placeholder="Enter property title">
          @if (propertyForm.get('title')?.hasError('required')) {
            <mat-error>Title is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3" placeholder="Describe your property"></textarea>
          @if (propertyForm.get('description')?.hasError('required')) {
            <mat-error>Description is required</mat-error>
          }
        </mat-form-field>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Location</mat-label>
            <input matInput formControlName="location" placeholder="Street address">
            @if (propertyForm.get('location')?.hasError('required')) {
              <mat-error>Location is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>City</mat-label>
            <mat-select formControlName="city">
              @for (city of cities; track city) {
                <mat-option [value]="city">{{ city }}</mat-option>
              }
            </mat-select>
            @if (propertyForm.get('city')?.hasError('required')) {
              <mat-error>City is required</mat-error>
            }
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Monthly Rent</mat-label>
            <span matPrefix>$&nbsp;</span>
            <input matInput type="number" formControlName="rent">
            @if (propertyForm.get('rent')?.hasError('required')) {
              <mat-error>Rent is required</mat-error>
            }
            @if (propertyForm.get('rent')?.hasError('min')) {
              <mat-error>Rent must be greater than 0</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Area (sqft)</mat-label>
            <input matInput type="number" formControlName="area">
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Bedrooms</mat-label>
            <mat-select formControlName="bedrooms">
              <mat-option [value]="0">Studio</mat-option>
              <mat-option [value]="1">1 Bedroom</mat-option>
              <mat-option [value]="2">2 Bedrooms</mat-option>
              <mat-option [value]="3">3 Bedrooms</mat-option>
              <mat-option [value]="4">4+ Bedrooms</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Bathrooms</mat-label>
            <mat-select formControlName="bathrooms">
              <mat-option [value]="1">1 Bathroom</mat-option>
              <mat-option [value]="2">2 Bathrooms</mat-option>
              <mat-option [value]="3">3+ Bathrooms</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Photo URLs (comma separated)</mat-label>
          <textarea matInput formControlName="photos" rows="2" placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"></textarea>
        </mat-form-field>

        <div class="amenities-section">
          <label>Amenities</label>
          <div class="amenities-grid">
            @for (amenity of allAmenities; track amenity) {
              <mat-checkbox 
                [checked]="selectedAmenities.includes(amenity)"
                (change)="toggleAmenity(amenity)">
                {{ amenity }}
              </mat-checkbox>
            }
          </div>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="loading">
        @if (loading) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          Add Property
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      min-width: 500px;

      @media (max-width: 600px) {
        min-width: auto;
      }
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;

      @media (max-width: 500px) {
        grid-template-columns: 1fr;
      }
    }

    .full-width {
      width: 100%;
    }

    .amenities-section {
      margin-top: 16px;

      label {
        font-weight: 500;
        display: block;
        margin-bottom: 12px;
      }
    }

    .amenities-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 8px;
    }
  `]
})
export class AddPropertyDialogComponent {
  propertyForm: FormGroup;
  loading = false;
  selectedAmenities: string[] = [];

  cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'San Francisco', 'Seattle', 'Boston'];
  allAmenities = ['WiFi', 'AC', 'Parking', 'Gym', 'Pool', 'Laundry', 'Pet Friendly', 'Balcony', 'Security', 'Elevator'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddPropertyDialogComponent>,
    private propertyService: PropertyService,
    private snackBar: MatSnackBar
  ) {
    this.propertyForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      location: ['', [Validators.required]],
      city: ['', [Validators.required]],
      rent: ['', [Validators.required, Validators.min(1)]],
      area: [500],
      bedrooms: [1],
      bathrooms: [1],
      photos: ['']
    });
  }

  toggleAmenity(amenity: string): void {
    const index = this.selectedAmenities.indexOf(amenity);
    if (index === -1) {
      this.selectedAmenities.push(amenity);
    } else {
      this.selectedAmenities.splice(index, 1);
    }
  }

  onSubmit(): void {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.propertyForm.value;

    const photos = formValue.photos
      ? formValue.photos.split(',').map((url: string) => url.trim()).filter((url: string) => url)
      : [];

    this.propertyService.createProperty({
      ...formValue,
      photos,
      amenities: this.selectedAmenities
    }).subscribe({
      next: () => {
        this.snackBar.open('Property added successfully!', 'Close', {
          duration: 3000,
          panelClass: 'success-snackbar'
        });
        this.dialogRef.close(true);
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open(error.error?.message || 'Failed to add property', 'Close', {
          duration: 5000,
          panelClass: 'error-snackbar'
        });
      }
    });
  }
}
