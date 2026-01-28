import { Component, inject, OnInit, HostListener, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  router = inject(Router);
  theme = inject(ThemeService);
  authService = inject(AuthService);
  toast = inject(ToastService);

  showReportsMenu = false;
  private destroy$ = new Subscription();
  pageTitle = 'Dashboard';
  currentUser: any = null;

  // Page titles mapping
  private pageTitles: { [key: string]: string } = {
    '/dashboard': 'Dashboard',
    '/academic-years': 'Academic Years',
    '/classes': 'Classes',
    '/students': 'Students',
    '/student-class-mappings': 'Student-Class Mappings',
    '/fee-structures': 'Fee Structures',
    '/emi': 'EMI Management',
    '/payments': 'Payments',
    '/reports': 'Reports',
    '/reports/student-wise-fee-status': 'Student-Wise Fee Status Report',
    '/reports/class-wise-fee-collection': 'Class-Wise Fee Collection Report',
    '/reports/academic-year-summary': 'Academic Year Summary Report',
    '/reports/paid-vs-pending': 'Paid vs Pending Report',
    '/reports/late-fee-collection': 'Late Fee Collection Report',
    '/reports/emi-outstanding': 'EMI Outstanding Report',
    '/auth/register': 'Register',
  };

  constructor(
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    // Get current user
    this.updateCurrentUser();
    // React to user updates (e.g., avatar/displayName changes)
    this.destroy$.add(
      this.authService.user$.subscribe(user => {
        if (user) {
          this.currentUser = user;
          this.cdr.detectChanges();
        }
      })
    );
    // Set initial page title
    this.setPageTitle(this.router.url);
    // Listen for route changes to update page title and user data
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.setPageTitle(event.url);
      // Update user data on route change in case it was updated
      this.updateCurrentUser();
    });
  }

  setPageTitle(url: string) {
    const path = url.split('?')[0];
    this.pageTitle = this.pageTitles[path] || 'Dashboard';
  }

  // Update current user data from auth service
  private updateCurrentUser() {
    const user = this.authService.getCurrentUser();
    this.currentUser = user || {
      fullName: 'User',
      name: 'User',
      displayName: 'User',
      email: 'user@example.com'
    };
  }

  toggleReportsMenu() {
    this.showReportsMenu = !this.showReportsMenu;
  }

  toggleDarkMode() {
    this.theme.toggleTheme();
  }

  logout() {
    // Clear auth and all localStorage data
    this.authService.logout();
    // Show logout success message
    this.toast.showSuccess('Logged out successfully');
    // Redirect to login page
    this.router.navigate(['/auth/login']);
  }
}