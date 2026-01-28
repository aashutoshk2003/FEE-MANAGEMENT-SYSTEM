import { Injectable, inject, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);
  private ngZone = inject(NgZone);
  private baseUrl = environment.apiUrl;
  private userSubject = new BehaviorSubject<any | null>(null);
  private tokenCheckInterval: any;

  constructor() {
    // Initialize cached user on service creation
    const user = this.getCurrentUser();
    if (user) {
      this.userSubject.next(user);
      this.startTokenCheck();
    }
  }

  /**
   * Start periodic token validation
   * Checks token validity every 5 minutes
   */
  private startTokenCheck() {
    // Clear any existing interval
    this.stopTokenCheck();
    
    // Don't validate immediately on page load to prevent flash of login
    // Only validate after the initial load
    this.tokenCheckInterval = setInterval(() => {
      this.validateToken().subscribe();
    }, 5 * 60 * 1000); // 5 minutes
  }

  /**
   * Stop the token validation interval
   */
  private stopTokenCheck() {
    if (this.tokenCheckInterval) {
      clearInterval(this.tokenCheckInterval);
    }
  }

  private getStorage(): Storage {
    // Always use sessionStorage now that remember me is removed
    return sessionStorage;
  }

  /**
   * Register a new user
   * @param data - Registration data {fullName, email, password}
   * @returns Observable with registration response
   */
  register(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, data);
  }

  /**
   * Login user with email and password
   * @param data - Login credentials {email, password}
   * @returns Observable with authentication token
   */
  login(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, data).pipe(
      tap(() => {
        // Start token validation after successful login
        this.startTokenCheck();
      })
    );
  }

  /**
   * Fetch and cache the current user's profile
   */
  getProfile(): Observable<any> {
    return this.http.get(`${this.baseUrl}/auth/profile`);
  }

  /**
   * Update profile fields (name, display name, avatar)
   */
  updateProfile(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/auth/profile`, data);
  }

  /**
   * Change password with current + new password
   */
  changePassword(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/change-password`, data);
  }

  /**
   * Verify user email with verification token
   * This is typically called via email link, may redirect
   * @param token - Email verification token
   * @returns Observable with verification response
   */
  verifyEmail(token: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/auth/verify/${token}`);
  }

  /**
   * Logout user by clearing all stored data from localStorage
   * Removes token, user data, preferences, and any other cached information
   */
  logout() {
    // Stop token validation
    this.stopTokenCheck();
    
    // Clear all authentication related data
    const theme = localStorage.getItem('theme'); // Preserve theme preference
    
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Restore theme preference if it exists
    if (theme) {
      localStorage.setItem('theme', theme);
    }
    
    // Update user subject
    this.userSubject.next(null);
  }

  /**
   * Validate the current token with the server
   * @returns Observable with validation result
   */
  validateToken(): Observable<boolean> {
    const token = this.getToken();
    if (!token) {
      // Don't force logout if there's no token - might be a public route
      return of(false);
    }

    // Skip validation if we're already on the login page
    if (this.router.url.startsWith('/auth/login')) {
      return of(true);
    }

    // Only validate token if we have one and we're not already validating
    return this.http.get(`${this.baseUrl}/auth/validate-token`, { 
      headers: { 'X-Skip-Interceptor': 'true' },
      observe: 'response' 
    }).pipe(
      map(response => {
        // Only consider it a failure if we get a 401/403
        if (response.status === 401 || response.status === 403) {
          this.forceLogout();
          return false;
        }
        return true;
      }),
      catchError((error) => {
        // Don't log out on network errors, only on explicit auth failures
        if (error.status === 401 || error.status === 403) {
          this.forceLogout();
        }
        return of(true); // Assume token is still valid on network errors
      })
    );
  }

  /**
   * Force logout and redirect to login page
   */
  forceLogout() {
    this.logout();
    // Use NgZone.run to ensure navigation happens in the Angular zone
    this.ngZone.run(() => {
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.routerState.snapshot.url }
      });
    });
  }

  /**
   * Get the current authentication token
   */
  getToken(): string | null {
    return sessionStorage.getItem('token');
  }

  /**
   * Check if user is authenticated
   * @returns true if token exists in sessionStorage
   */
  isAuthenticated(): boolean {
    // Check sessionStorage for token
    return !!this.getToken();
  }

  /**
   * Decode and return current user info from JWT token
   * Extracts user data from token payload without server call
   * @returns User object {id, email, fullName, name} or null if no valid token
   */
  getCurrentUser(): any | null {
    // Prefer cached user object first
    const storage = this.getStorage();
    const cached = storage.getItem('user');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Error parsing cached user', e);
      }
    }

    // Fallback: decode token
    let token = sessionStorage.getItem('token');
    if (!token) return null;
    
    try {
      // Split the token into its three parts
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      
      // Decode the payload (middle part) - add padding if needed
      let payload = parts[1];
      payload += '='.repeat((4 - (payload.length % 4)) % 4);
      
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      const tokenPayload = JSON.parse(decoded);
      
      // Return the user data from the token
      return {
        id: tokenPayload.id || tokenPayload.sub,
        email: tokenPayload.email || '',
        fullName: tokenPayload.fullName || tokenPayload.name || 'User',
        name: tokenPayload.displayName || tokenPayload.fullName || tokenPayload.name || 'User',
        displayName: tokenPayload.displayName || tokenPayload.fullName || tokenPayload.name || 'User',
        avatarUrl: tokenPayload.avatarUrl || null
      };
    } catch (e) {
      console.error('Error decoding token:', e);
      return null;
    }
  }

  /**
   * Cache user profile in the same storage as the token
   */
  setCurrentUser(user: any) {
    const storage = this.getStorage();
    storage.setItem('user', JSON.stringify(user));
    this.userSubject.next(user);
  }

  /**
   * Observable stream for components to react to user changes
   */
  get user$() {
    return this.userSubject.asObservable();
  }
}
