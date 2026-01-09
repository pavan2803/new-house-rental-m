import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatCardModule],
  template: `
    <section class="hero">
      <div class="hero-content">
        <h1>Find Your Perfect Home</h1>
        <p>Discover rental properties that match your lifestyle. Connect directly with property owners.</p>
        <div class="hero-actions">
          <a mat-raised-button color="primary" routerLink="/properties" class="large-btn">
            Browse Properties
            <mat-icon>arrow_forward</mat-icon>
          </a>
          <a mat-stroked-button color="primary" routerLink="/register" class="large-btn">
            List Your Property
          </a>
        </div>
      </div>
    </section>

    <section class="features container">
      <h2>Why Choose HomeNest?</h2>
      <div class="feature-grid">
        <mat-card>
          <mat-card-content>
            <mat-icon color="primary">search</mat-icon>
            <h3>Easy Search</h3>
            <p>Find properties by location, budget, and amenities with our powerful search filters.</p>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-content>
            <mat-icon color="primary">verified_user</mat-icon>
            <h3>Verified Listings</h3>
            <p>All properties are verified to ensure quality and authenticity.</p>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-content>
            <mat-icon color="primary">handshake</mat-icon>
            <h3>Direct Contact</h3>
            <p>Connect directly with property owners without any middlemen.</p>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-content>
            <mat-icon color="primary">speed</mat-icon>
            <h3>Quick Booking</h3>
            <p>Submit booking requests instantly and get quick responses.</p>
          </mat-card-content>
        </mat-card>
      </div>
    </section>

    <section class="cta">
      <div class="container">
        <h2>Ready to Find Your New Home?</h2>
        <p>Join thousands of happy tenants who found their perfect rental through HomeNest.</p>
        <a mat-raised-button color="accent" routerLink="/register" class="large-btn">
          Get Started Today
        </a>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, #3f51b5 0%, #7986cb 100%);
      color: white;
      padding: 100px 20px;
      text-align: center;
    }

    .hero-content {
      max-width: 800px;
      margin: 0 auto;

      h1 {
        font-size: 48px;
        margin-bottom: 16px;
        font-weight: 300;
      }

      p {
        font-size: 20px;
        opacity: 0.9;
        margin-bottom: 32px;
      }
    }

    .hero-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .large-btn {
      padding: 12px 32px;
      font-size: 16px;
    }

    .features {
      padding: 80px 20px;
      text-align: center;

      h2 {
        font-size: 32px;
        margin-bottom: 48px;
        font-weight: 400;
      }
    }

    .feature-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 24px;

      mat-card {
        padding: 32px;
        text-align: center;

        mat-icon {
          font-size: 48px;
          height: 48px;
          width: 48px;
          margin-bottom: 16px;
        }

        h3 {
          font-size: 20px;
          margin-bottom: 8px;
        }

        p {
          color: #666;
          line-height: 1.6;
        }
      }
    }

    .cta {
      background: #f5f5f5;
      padding: 80px 20px;
      text-align: center;

      h2 {
        font-size: 32px;
        margin-bottom: 16px;
      }

      p {
        color: #666;
        margin-bottom: 32px;
        font-size: 18px;
      }
    }
  `]
})
export class HomeComponent {}
