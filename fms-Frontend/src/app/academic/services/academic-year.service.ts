import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of, shareReplay, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  AcademicYear, 
  CreateAcademicYearRequest, 
  UpdateAcademicYearRequest,
  AcademicYearResponse,
  AcademicYearError
} from '../models/academic-year.model';

@Injectable({
  providedIn: 'root'
})
export class AcademicYearService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  private academicYearsCache$: Observable<AcademicYear[]> | null = null;

  /**
   * Get all academic years
   * @returns Observable with array of academic years
   */
  getAcademicYears(): Observable<AcademicYear[]> {
    if (!this.academicYearsCache$) {
      this.academicYearsCache$ = this.http.get<AcademicYearResponse>(`${this.base}/academic-years`).pipe(
        map((res: AcademicYearResponse) => {
          // Handle standardized API response format
          if (res.success && res.data && Array.isArray(res.data)) {
            return res.data;
          }
          // Fallback for direct array response
          if (Array.isArray(res)) return res;
          return [];
        }),
        catchError((error) => this.handleError(error)),
        shareReplay(1) // Cache the last emitted value and share among subscribers
      );
    }
    return this.academicYearsCache$;
  }

  /**
   * Get a specific academic year by ID
   * @param id - The academic year ID
   * @returns Observable with academic year data
   */
  getAcademicYearById(id: string): Observable<AcademicYear> {
    return this.http.get<AcademicYearResponse>(`${this.base}/academic-years/${id}`).pipe(
      map((res: AcademicYearResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as AcademicYear;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Create a new academic year
   * @param data - Academic year data
   * @returns Observable with created academic year
   */
  createAcademicYear(data: CreateAcademicYearRequest): Observable<AcademicYear> {
    // Convert dates to YYYY-MM-DD format for API
    const requestData = {
      ...data,
      startDate: this.formatDateForApi(data.startDate),
      endDate: this.formatDateForApi(data.endDate)
    };

    return this.http.post<AcademicYearResponse>(`${this.base}/academic-years`, requestData).pipe(
      map((res: AcademicYearResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as AcademicYear;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful creation
    );
  }

  /**
   * Update an academic year
   * @param id - The academic year ID
   * @param data - Updated academic year data
   * @returns Observable with updated academic year
   */
  updateAcademicYear(id: string, data: UpdateAcademicYearRequest): Observable<AcademicYear> {
    // Convert dates to YYYY-MM-DD format for API if present
    const requestData = {
      ...data,
      ...(data.startDate && { startDate: this.formatDateForApi(data.startDate) }),
      ...(data.endDate && { endDate: this.formatDateForApi(data.endDate) })
    };

    return this.http.put<AcademicYearResponse>(`${this.base}/academic-years/${id}`, requestData).pipe(
      map((res: AcademicYearResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as AcademicYear;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful update
    );
  }

  /**
   * Delete an academic year
   * @param id - The academic year ID
   * @returns Observable with success message
   */
  deleteAcademicYear(id: string): Observable<AcademicYearResponse> {
    return this.http.delete<AcademicYearResponse>(`${this.base}/academic-years/${id}`).pipe(
      map((res: AcademicYearResponse) => {
        // Handle standardized API response format
        if (res.success) {
          return res;
        }
        throw new Error(res.message || 'Delete operation failed');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful deletion
    );
  }

  /**
   * Clear the academic years cache
   * Call this when you know the cached data is stale
   */
  clearCache() {
    this.academicYearsCache$ = null;
  }

  /**
   * Get active academic year
   * @returns Observable with active academic year or null
   */
  getActiveAcademicYear(): Observable<AcademicYear | null> {
    return this.getAcademicYears().pipe(
      map((years: AcademicYear[]) => years.find(year => year.isActive) || null)
    );
  }

  /**
   * Set academic year as active (deactivate others)
   * @param id - The academic year ID to activate
   * @returns Observable with updated academic year
   */
  setActiveAcademicYear(id: string): Observable<AcademicYear> {
    return this.updateAcademicYear(id, { isActive: true });
  }

  /**
   * Format date for API requests (YYYY-MM-DD)
   * @param date - Date object or string
   * @returns Formatted date string
   */
  private formatDateForApi(date: Date | string): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Handle HTTP errors with proper error messages
   * @param error - HTTP error response
   * @returns Observable with error
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.status === 400) {
      errorMessage = 'Invalid input data or academic year has associated classes';
    } else if (error.status === 401) {
      errorMessage = 'Missing or invalid authentication token';
    } else if (error.status === 403) {
      errorMessage = 'User doesn\'t have ADMIN role';
    } else if (error.status === 404) {
      errorMessage = 'Academic year not found';
    } else if (error.status === 409) {
      errorMessage = 'Academic year with the same name already exists';
    } else if (error.status === 500) {
      errorMessage = 'Unexpected server error';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('API Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
