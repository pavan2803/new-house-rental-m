import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule
    ,MatDividerModule
  ],
  template: `
    <mat-toolbar color="primary">
      <a routerLink="/" class="logo">
        <mat-icon>home</mat-icon>
        <span>HomeNest</span>
      </a>

      <span class="spacer"></span>

      <nav class="nav-links">
        <a mat-button routerLink="/properties" routerLinkActive="active">
          Properties
        </a>

        @if (!authService.isLoggedIn()) {
          <a mat-button routerLink="/login">Sign In</a>
          <a mat-raised-button color="accent" routerLink="/register">Sign Up</a>
        }

        @if (authService.isLoggedIn()) {
          @if (authService.userRole() === 'tenant') {
            <a mat-button routerLink="/tenant/bookings" routerLinkActive="active">
              My Bookings
            </a>
          }

          @if (authService.userRole() === 'owner') {
            <a mat-button routerLink="/owner/dashboard" routerLinkActive="active">
              Dashboard
            </a>
          }

          @if (authService.userRole() === 'admin') {
            <a mat-button routerLink="/admin/dashboard" routerLinkActive="active">
              Admin Panel
            </a>
          }

          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu">
            <div class="user-info">
              <strong>{{ authService.currentUser()?.name }}</strong>
              <span>{{ authService.currentUser()?.email }}</span>
              <span class="role-badge">{{ authService.userRole() | uppercase }}</span>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span>Logout</span>
            </button>
          </mat-menu>
        }
      </nav>
    </mat-toolbar>
  `,
  styles: [`
    mat-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      color: white;
      text-decoration: none;
      font-size: 20px;
      font-weight: 500;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .nav-links a.active {
      background: rgba(255, 255, 255, 0.1);
    }

    .user-info {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;

      strong {
        font-size: 14px;
      }

      span {
        font-size: 12px;
        color: #666;
      }

      .role-badge {
        display: inline-block;
        padding: 2px 8px;
        background: #e8eaf6;
        color: #3f51b5;
        border-radius: 12px;
        font-size: 10px;
        font-weight: 500;
        margin-top: 4px;
        width: fit-content;
      }
    }
  `]
})
export class HeaderComponent {
  constructor(public authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
