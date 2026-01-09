import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PropertyService } from '../../../services/property.service';
import { Property, PropertyFilter } from '../../../models/property.model';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatExpansionModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container">
      <header class="page-header">
        <h1>Find Your Perfect Home</h1>
        <p>Browse available rental properties</p>
      </header>

      <mat-expansion-panel class="filters-panel">
        <mat-expansion-panel-header>
          <mat-panel-title>
            <mat-icon>filter_list</mat-icon>
            Search & Filter
          </mat-panel-title>
        </mat-expansion-panel-header>

        <form [formGroup]="filterForm" class="filter-form">
          <mat-form-field appearance="outline">
            <mat-label>Location</mat-label>
            <input matInput formControlName="location" placeholder="Search by location">
            <mat-icon matPrefix>location_on</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>City</mat-label>
            <mat-select formControlName="city">
              <mat-option value="">All Cities</mat-option>
              @for (city of cities; track city) {
                <mat-option [value]="city">{{ city }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Min Rent</mat-label>
            <input matInput type="number" formControlName="minRent" placeholder="Min">
            <span matPrefix>$</span>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Max Rent</mat-label>
            <input matInput type="number" formControlName="maxRent" placeholder="Max">
            <span matPrefix>$</span>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Bedrooms</mat-label>
            <mat-select formControlName="bedrooms">
              <mat-option value="">Any</mat-option>
              <mat-option [value]="0">Studio</mat-option>
              <mat-option [value]="1">1 Bedroom</mat-option>
              <mat-option [value]="2">2 Bedrooms</mat-option>
              <mat-option [value]="3">3+ Bedrooms</mat-option>
            </mat-select>
          </mat-form-field>

          <div class="filter-actions">
            <button mat-raised-button color="primary" (click)="applyFilters()">
              <mat-icon>search</mat-icon>
              Search
            </button>
            <button mat-stroked-button (click)="clearFilters()">
              Clear
            </button>
          </div>
        </form>

        <div class="amenities-filter">
          <label>Amenities:</label>
          <mat-chip-listbox multiple>
            @for (amenity of allAmenities; track amenity) {
              <mat-chip-option 
                [selected]="selectedAmenities.includes(amenity)"
                (click)="toggleAmenity(amenity)">
                {{ amenity }}
              </mat-chip-option>
            }
          </mat-chip-listbox>
        </div>
      </mat-expansion-panel>

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
          <p>Loading properties...</p>
        </div>
      } @else if (properties.length === 0) {
        <div class="no-results">
          <mat-icon>search_off</mat-icon>
          <h3>No properties found</h3>
          <p>Try adjusting your search filters</p>
        </div>
      } @else {
        <div class="results-count">
          <span>{{ properties.length }} properties found</span>
        </div>
        
        <div class="property-grid">
          @for (property of properties; track property.id) {
            <mat-card class="property-card">
              <img mat-card-image [src]="property.photos[0] || 'assets/placeholder.jpg'" [alt]="property.title">
              
              <div class="property-badge" [class.available]="property.isAvailable">
                {{ property.isAvailable ? 'Available' : 'Unavailable' }}
              </div>

              <mat-card-content>
                <div class="property-location">
                  <mat-icon>location_on</mat-icon>
                  <span>{{ property.city }}</span>
                </div>
                
                <h3>{{ property.title }}</h3>
                <p class="description">{{ property.description | slice:0:100 }}...</p>

                <div class="property-features">
                  <span><mat-icon>bed</mat-icon> {{ property.bedrooms === 0 ? 'Studio' : property.bedrooms + ' Bed' }}</span>
                  <span><mat-icon>bathtub</mat-icon> {{ property.bathrooms }} Bath</span>
                  <span><mat-icon>square_foot</mat-icon> {{ property.area }} sqft</span>
                </div>

                <div class="amenities">
                  @for (amenity of property.amenities.slice(0, 3); track amenity) {
                    <span class="amenity-chip">{{ amenity }}</span>
                  }
                  @if (property.amenities.length > 3) {
                    <span class="amenity-chip more">+{{ property.amenities.length - 3 }}</span>
                  }
                </div>
              </mat-card-content>

              <mat-card-actions>
                <div class="price">
                  <span class="amount">\${{ property.rent | number }}</span>
                  <span class="period">/month</span>
                </div>
                <a mat-raised-button color="primary" [routerLink]="['/properties', property.id]">
                  View Details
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
        font-size: 36px;
        font-weight: 300;
        margin-bottom: 8px;
      }

      p {
        color: #666;
        font-size: 18px;
      }
    }

    .filters-panel {
      margin-bottom: 32px;

      mat-panel-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }
    }

    .filter-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .filter-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .amenities-filter {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;

      label {
        font-weight: 500;
      }
    }

    .loading {
      text-align: center;
      padding: 80px 0;

      p {
        margin-top: 16px;
        color: #666;
      }
    }

    .no-results {
      text-align: center;
      padding: 80px 0;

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
    }

    .results-count {
      margin-bottom: 16px;
      color: #666;
    }

    .property-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
      padding-bottom: 40px;
    }

    .property-card {
      position: relative;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }

      img {
        height: 200px;
        object-fit: cover;
      }

      .property-badge {
        position: absolute;
        top: 16px;
        right: 16px;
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
      }

      mat-card-content {
        padding: 16px;
      }

      .property-location {
        display: flex;
        align-items: center;
        gap: 4px;
        color: #666;
        font-size: 14px;
        margin-bottom: 8px;

        mat-icon {
          font-size: 16px;
          height: 16px;
          width: 16px;
        }
      }

      h3 {
        font-size: 18px;
        margin-bottom: 8px;
        line-height: 1.3;
      }

      .description {
        color: #666;
        font-size: 14px;
        line-height: 1.5;
        margin-bottom: 12px;
      }

      .property-features {
        display: flex;
        gap: 16px;
        margin-bottom: 12px;
        color: #666;
        font-size: 14px;

        span {
          display: flex;
          align-items: center;
          gap: 4px;

          mat-icon {
            font-size: 16px;
            height: 16px;
            width: 16px;
          }
        }
      }

      .amenities {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;

        .amenity-chip {
          padding: 2px 8px;
          background: #e8eaf6;
          color: #3f51b5;
          border-radius: 12px;
          font-size: 11px;

          &.more {
            background: #f5f5f5;
            color: #666;
          }
        }
      }

      mat-card-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-top: 1px solid #eee;

        .price {
          .amount {
            font-size: 24px;
            font-weight: 500;
            color: #3f51b5;
          }

          .period {
            color: #666;
            font-size: 14px;
          }
        }
      }
    }
  `]
})
export class PropertyListComponent implements OnInit {
  properties: Property[] = [];
  loading = true;
  filterForm: FormGroup;
  selectedAmenities: string[] = [];

  cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'San Francisco'];
  allAmenities = ['WiFi', 'AC', 'Parking', 'Gym', 'Pool', 'Laundry', 'Pet Friendly', 'Balcony'];

  constructor(
    private propertyService: PropertyService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      location: [''],
      city: [''],
      minRent: [''],
      maxRent: [''],
      bedrooms: ['']
    });
  }

  ngOnInit(): void {
    this.loadProperties();
  }

  loadProperties(): void {
    this.loading = true;
    this.propertyService.getProperties().subscribe({
      next: (properties) => {
        this.properties = properties;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    const filter: PropertyFilter = {
      ...this.filterForm.value,
      amenities: this.selectedAmenities
    };

    this.loading = true;
    this.propertyService.getProperties(filter).subscribe({
      next: (properties) => {
        this.properties = properties;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.selectedAmenities = [];
    this.loadProperties();
  }

  toggleAmenity(amenity: string): void {
    const index = this.selectedAmenities.indexOf(amenity);
    if (index === -1) {
      this.selectedAmenities.push(amenity);
    } else {
      this.selectedAmenities.splice(index, 1);
    }
  }
}
