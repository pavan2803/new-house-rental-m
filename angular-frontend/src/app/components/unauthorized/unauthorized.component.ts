import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule],
  template: `
    <div class="unauthorized-container">
      <mat-icon>lock</mat-icon>
      <h1>Access Denied</h1>
      <p>You don't have permission to access this page.</p>
      <div class="actions">
        <a mat-raised-button color="primary" routerLink="/">
          Go to Home
        </a>
        <a mat-stroked-button routerLink="/login">
          Sign In
        </a>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      text-align: center;
      padding: 20px;

      mat-icon {
        font-size: 80px;
        height: 80px;
        width: 80px;
        color: #f44336;
        margin-bottom: 24px;
      }

      h1 {
        font-size: 32px;
        font-weight: 300;
        margin-bottom: 8px;
      }

      p {
        color: #666;
        margin-bottom: 32px;
      }

      .actions {
        display: flex;
        gap: 16px;
      }
    }
  `]
})
export class UnauthorizedComponent {}
