import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of, shareReplay, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  StudentClassMapping, 
  CreateStudentClassMappingRequest,
  StudentClassMappingResponse,
  StudentClassMappingError,
  ClassStrength
} from '../models/student-class-mapping.model';

@Injectable({
  providedIn: 'root'
})
export class StudentClassMappingService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  private mappingsCache$: Observable<StudentClassMapping[]> | null = null;

  /**
   * Get all student-class mappings
   * @returns Observable with array of mappings
   */
  getAllMappings(): Observable<StudentClassMapping[]> {
    if (!this.mappingsCache$) {
      this.mappingsCache$ = this.http.get<any>(`${this.base}/student-class-mappings`).pipe(
        map((res: any) => {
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
    return this.mappingsCache$;
  }

  /**
   * Create a new student-class mapping
   * @param data - Mapping data
   * @returns Observable with created mapping
   */
  createMapping(data: CreateStudentClassMappingRequest): Observable<StudentClassMapping> {
    return this.http.post<any>(`${this.base}/student-class-mappings`, data).pipe(
      map((res: any) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as StudentClassMapping;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful creation
    );
  }

  /**
   * Get mappings by student ID
   * @param studentId - The student ID
   * @returns Observable with array of mappings
   */
  getMappingsByStudentId(studentId: string): Observable<StudentClassMapping[]> {
    return this.http.get<any>(`${this.base}/student-class-mappings/student/${studentId}`).pipe(
      map((res: any) => {
        // Handle standardized API response format
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct array response
        if (Array.isArray(res)) return res;
        return [];
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get active mapping for student and academic year
   * @param studentId - The student ID
   * @param academicYearId - The academic year ID
   * @returns Observable with active mapping
   */
  getActiveMapping(studentId: string, academicYearId: string): Observable<StudentClassMapping | null> {
    return this.http.get<any>(`${this.base}/student-class-mappings/student/${studentId}/academic-year/${academicYearId}/active`).pipe(
      map((res: any) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Handle case where no active mapping exists
        if (res.success && !res.data) {
          return null;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as StudentClassMapping;
        }
        return null;
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get mappings by class ID
   * @param classId - The class ID
   * @returns Observable with array of mappings
   */
  getMappingsByClassId(classId: string): Observable<StudentClassMapping[]> {
    return this.http.get<any>(`${this.base}/student-class-mappings/class/${classId}`).pipe(
      map((res: any) => {
        // Handle standardized API response format
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct array response
        if (Array.isArray(res)) return res;
        return [];
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get class current strength
   * @param classId - The class ID
   * @returns Observable with class strength data
   */
  getClassStrength(classId: string): Observable<ClassStrength> {
    return this.http.get<any>(`${this.base}/student-class-mappings/class/${classId}/strength`).pipe(
      map((res: any) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as ClassStrength;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Synchronize class strength
   * @param classId - The class ID
   * @returns Observable with sync result
   */
  syncClassStrength(classId: string): Observable<any> {
    return this.http.post<any>(`${this.base}/student-class-mappings/class/${classId}/sync-strength`, {}).pipe(
      map((res: any) => {
        // Handle standardized API response format
        if (res.success) {
          return res;
        }
        throw new Error(res.message || 'Sync operation failed');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Clear the mappings cache
   * Call this when you know the cached data is stale
   */
  clearCache() {
    this.mappingsCache$ = null;
  }

  /**
   * Get active mappings only
   * @returns Observable with array of active mappings
   */
  getActiveMappings(): Observable<StudentClassMapping[]> {
    return this.getAllMappings().pipe(
      map((mappings: StudentClassMapping[]) => mappings.filter(mapping => mapping.isActive))
    );
  }

  /**
   * Get mappings by academic year
   * @param academicYearId - The academic year ID
   * @returns Observable with array of mappings
   */
  getMappingsByAcademicYear(academicYearId: string): Observable<StudentClassMapping[]> {
    return this.getAllMappings().pipe(
      map((mappings: StudentClassMapping[]) => 
        mappings.filter(mapping => mapping.academicYearId === academicYearId)
      )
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
      errorMessage = 'Invalid input data';
    } else if (error.status === 401) {
      errorMessage = 'Missing or invalid authentication token';
    } else if (error.status === 403) {
      errorMessage = 'User doesn\'t have required role';
    } else if (error.status === 404) {
      errorMessage = 'Resource not found';
    } else if (error.status === 409) {
      errorMessage = 'Mapping already exists';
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
