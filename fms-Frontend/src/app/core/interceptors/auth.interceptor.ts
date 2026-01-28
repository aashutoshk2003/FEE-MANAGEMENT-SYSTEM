import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HttpStatusCode
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private router = inject(Router);
  private authService = inject(AuthService);

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    // Skip interceptor for certain requests
    if (request.headers.has('X-Skip-Interceptor')) {
      const newRequest = request.clone({
        headers: request.headers.delete('X-Skip-Interceptor')
      });
      return next.handle(newRequest);
    }

    // Skip handling for auth-related requests to prevent redirect loops
    if (request.url.includes('/auth/') || request.url.includes('/public/')) {
      return next.handle(request);
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Only handle 401/403 errors and only if we're not already on the login page
        if (
          (error.status === HttpStatusCode.Unauthorized ||
           error.status === HttpStatusCode.Forbidden) &&
          !this.router.url.startsWith('/auth/login')
        ) {
          // Only force logout if we're not already on the login page
          this.authService.forceLogout();
        }
        return throwError(() => error);
      })
    );
  }
}
