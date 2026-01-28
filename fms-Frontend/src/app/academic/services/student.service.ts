import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of, shareReplay, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  Student, 
  CreateStudentRequest, 
  UpdateStudentRequest,
  StudentResponse,
  StudentError
} from '../models/student.model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  private studentsCache$: Observable<Student[]> | null = null;

  /**
   * Get all students
   * @returns Observable with array of students
   */
  getStudents(): Observable<Student[]> {
    if (!this.studentsCache$) {
      this.studentsCache$ = this.http.get<any>(`${this.base}/students`).pipe(
        map((res: any) => {
          // Handle the actual API response format: {success: true, message: "...", data: {count: 5, data: [...]}}
          if (res.success && res.data && res.data.data && Array.isArray(res.data.data)) {
            return res.data.data;
          }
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
    return this.studentsCache$;
  }

  /**
   * Get a specific student by ID
   * @param id - The student ID
   * @returns Observable with student data
   */
  getStudentById(id: string): Observable<Student> {
    return this.http.get<any>(`${this.base}/students/${id}`).pipe(
      map((res: any) => {
        // Handle the actual API response format: {success: true, message: "...", data: {...}}
        if (res.success && res.data && res.data.data && !Array.isArray(res.data.data)) {
          return res.data.data;
        }
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as Student;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Create a new student
   * @param data - Student data
   * @returns Observable with created student
   */
  createStudent(data: CreateStudentRequest): Observable<Student> {
    // Convert date to YYYY-MM-DD format for API
    const requestData = {
      ...data,
      dateOfBirth: this.formatDateForApi(data.dateOfBirth)
    };

    return this.http.post<any>(`${this.base}/students`, requestData).pipe(
      map((res: any) => {
        // Handle the actual API response format: {success: true, message: "...", data: {...}}
        if (res.success && res.data && res.data.data && !Array.isArray(res.data.data)) {
          return res.data.data;
        }
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as Student;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful creation
    );
  }

  /**
   * Update a student
   * @param id - The student ID
   * @param data - Updated student data
   * @returns Observable with updated student
   */
  updateStudent(id: string, data: UpdateStudentRequest): Observable<Student> {
    // Convert date to YYYY-MM-DD format for API if present
    const requestData = {
      ...data,
      ...(data.dateOfBirth && { dateOfBirth: this.formatDateForApi(data.dateOfBirth) })
    };

    return this.http.patch<any>(`${this.base}/students/${id}`, requestData).pipe(
      map((res: any) => {
        // Handle the actual API response format: {success: true, message: "...", data: {...}}
        if (res.success && res.data && res.data.data && !Array.isArray(res.data.data)) {
          return res.data.data;
        }
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as Student;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful update
    );
  }

  /**
   * Delete a student
   * @param id - The student ID
   * @returns Observable with success message
   */
  deleteStudent(id: string): Observable<any> {
    return this.http.delete<any>(`${this.base}/students/${id}`).pipe(
      map((res: any) => {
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
   * Clear the students cache
   * Call this when you know the cached data is stale
   */
  clearCache() {
    this.studentsCache$ = null;
  }

  /**
   * Get active students
   * @returns Observable with array of active students
   */
  getActiveStudents(): Observable<Student[]> {
    return this.getStudents().pipe(
      map((students: Student[]) => students.filter(student => student.status === 'ACTIVE'))
    );
  }

  /**
   * Search students by name
   * @param query - Search query
   * @returns Observable with filtered students
   */
  searchStudents(query: string): Observable<Student[]> {
    return this.getStudents().pipe(
      map((students: Student[]) => {
        const lowerQuery = query.toLowerCase();
        return students.filter(student => 
          student.firstName.toLowerCase().includes(lowerQuery) ||
          student.lastName.toLowerCase().includes(lowerQuery) ||
          student.studentId.toLowerCase().includes(lowerQuery)
        );
      })
    );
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
      errorMessage = 'Invalid input data';
    } else if (error.status === 401) {
      errorMessage = 'Missing or invalid authentication token';
    } else if (error.status === 403) {
      errorMessage = 'User doesn\'t have ADMIN role';
    } else if (error.status === 404) {
      errorMessage = 'Student not found';
    } else if (error.status === 409) {
      errorMessage = 'Student with the same details already exists';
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
