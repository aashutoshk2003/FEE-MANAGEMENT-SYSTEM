import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of, shareReplay, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  Class, 
  CreateClassRequest, 
  UpdateClassRequest,
  ClassResponse,
  ClassError
} from '../models/class.model';

@Injectable({
  providedIn: 'root'
})
export class ClassService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  private classesCache$: Observable<Class[]> | null = null;

  /**
   * Get all classes
   * @returns Observable with array of classes
   */
  getClasses(): Observable<Class[]> {
    if (!this.classesCache$) {
      this.classesCache$ = this.http.get<ClassResponse>(`${this.base}/classes`).pipe(
        map((res: any) => {
          // Handle nested API response format: {success: true, message: "...", data: {data: [...], count: N}}
          if (res.success && res.data && res.data.data && Array.isArray(res.data.data)) {
            return res.data.data;
          }
          // Handle standardized API response format: {success: true, data: [...]}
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
    return this.classesCache$;
  }

  /**
   * Get a specific class by ID
   * @param id - The class ID
   * @returns Observable with class data
   */
  getClassById(id: string): Observable<Class> {
    return this.http.get<ClassResponse>(`${this.base}/classes/${id}`).pipe(
      map((res: ClassResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as Class;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Create a new class
   * @param data - Class data
   * @returns Observable with created class
   */
  createClass(data: CreateClassRequest): Observable<Class> {
    return this.http.post<ClassResponse>(`${this.base}/classes`, data).pipe(
      map((res: ClassResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as Class;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful creation
    );
  }

  /**
   * Update a class
   * @param id - The class ID
   * @param data - Updated class data
   * @returns Observable with updated class
   */
  updateClass(id: string, data: UpdateClassRequest): Observable<Class> {
    return this.http.patch<ClassResponse>(`${this.base}/classes/${id}`, data).pipe(
      map((res: ClassResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as Class;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful update
    );
  }

  /**
   * Delete a class
   * @param id - The class ID
   * @returns Observable with success message
   */
  deleteClass(id: string): Observable<ClassResponse> {
    return this.http.delete<ClassResponse>(`${this.base}/classes/${id}`).pipe(
      map((res: ClassResponse) => {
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
   * Clear the classes cache
   * Call this when you know the cached data is stale
   */
  clearCache() {
    this.classesCache$ = null;
  }

  /**
   * Get active classes
   * @returns Observable with array of active classes
   */
  getActiveClasses(): Observable<Class[]> {
    return this.getClasses().pipe(
      map((classes: Class[]) => classes.filter(cls => cls.isActive))
    );
  }

  /**
   * Get classes by academic year
   * @param academicYearId - The academic year ID
   * @returns Observable with array of classes for the academic year
   */
  getClassesByAcademicYear(academicYearId: string): Observable<Class[]> {
    return this.getClasses().pipe(
      map((classes: Class[]) => classes.filter(cls => cls.academicYearId === academicYearId))
    );
  }

  /**
   * Handle HTTP errors with proper error messages
   * @param error - HTTP error response
   * @returns Observable with error
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.status === 400) {
      errorMessage = 'Invalid input data or class has associated students';
    } else if (error.status === 401) {
      errorMessage = 'Missing or invalid authentication token';
    } else if (error.status === 403) {
      errorMessage = 'User doesn\'t have ADMIN role';
    } else if (error.status === 404) {
      errorMessage = 'Class not found';
    } else if (error.status === 409) {
      errorMessage = 'Class with the same name already exists in this academic year';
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
