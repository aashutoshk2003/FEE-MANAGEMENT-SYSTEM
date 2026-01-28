import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastService } from '../services/toast.service';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Global error interceptor: shows toasts for non-auth endpoints.
// For `/auth` endpoints we rethrow so auth components can show modals/inline errors.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const router = inject(Router);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((err: any) => {
      // If the request is an auth-related endpoint, let the auth components handle UI.
      try {
        if (req.url.includes('/auth')) {
          return throwError(() => err);
        }

        const serverMessage = err?.error?.message || err?.message;
        const isAuthScreen = router.url.startsWith('/auth');

        if (err?.status === 0) {
          toast.showError('Network error: Please check your connection.');
        } else if (err?.status === 401) {
          // Clear any stale auth data to prevent repeated unauthorized calls
          auth.logout();
          // Only redirect away when we are not already on an auth screen (login/register)
          if (!isAuthScreen) {
            toast.showError(serverMessage || 'Session expired. Please login again.');
            try { router.navigate(['/auth/login']); } catch (e) { /* noop */ }
          }
        } else if (err?.status === 404) {
          toast.showError(serverMessage || 'Resource not found');
        } else if (err?.status >= 400 && err?.status < 500) {
          toast.showError(serverMessage || 'Request failed. Please check inputs.');
        } else if (err?.status >= 500) {
          toast.showError('Server error. Please try again later.');
        } else {
          toast.showError(serverMessage || 'An error occurred');
        }
      } catch (e) {
        console.error('Error interceptor failed', e);
      }

      return throwError(() => err);
    })
  );
};
