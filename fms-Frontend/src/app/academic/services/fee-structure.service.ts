import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of, shareReplay, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  FeeStructure, 
  CreateFeeStructureDto, 
  UpdateFeeStructureDto,
  ToggleActiveDto,
  ToggleLockDto,
  FeeStructureResponse,
  FeeStructureError
} from '../models/fee-structure.model';

@Injectable({
  providedIn: 'root'
})
export class FeeStructureService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  private feeStructuresCache$: Observable<FeeStructure[]> | null = null;

  /**
   * Get all fee structures
   * @returns Observable with array of fee structures
   */
  getFeeStructures(): Observable<FeeStructure[]> {
    if (!this.feeStructuresCache$) {
      this.feeStructuresCache$ = this.http.get<FeeStructureResponse>(`${this.base}/fee-structures`).pipe(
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
    return this.feeStructuresCache$;
  }

  /**
   * Get a specific fee structure by ID
   * @param id - The fee structure ID
   * @returns Observable with fee structure data
   */
  getFeeStructureById(id: string): Observable<FeeStructure> {
    return this.http.get<FeeStructureResponse>(`${this.base}/fee-structures/${id}`).pipe(
      map((res: FeeStructureResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as FeeStructure;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Create a new fee structure
   * @param data - Fee structure data
   * @returns Observable with created fee structure
   */
  createFeeStructure(data: CreateFeeStructureDto): Observable<FeeStructure> {
    return this.http.post<FeeStructureResponse>(`${this.base}/fee-structures`, data).pipe(
      map((res: FeeStructureResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as FeeStructure;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful creation
    );
  }

  /**
   * Update a fee structure
   * @param id - The fee structure ID
   * @param data - Updated fee structure data
   * @returns Observable with updated fee structure
   */
  updateFeeStructure(id: string, data: UpdateFeeStructureDto): Observable<FeeStructure> {
    return this.http.patch<FeeStructureResponse>(`${this.base}/fee-structures/${id}`, data).pipe(
      map((res: FeeStructureResponse) => {
        // Handle standardized API response format
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        // Fallback for direct object response
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as FeeStructure;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache()) // Clear cache after successful update
    );
  }

  /**
   * Delete a fee structure
   * @param id - The fee structure ID
   * @returns Observable with success message
   */
  deleteFeeStructure(id: string): Observable<FeeStructureResponse> {
    return this.http.delete<FeeStructureResponse>(`${this.base}/fee-structures/${id}`).pipe(
      map((res: FeeStructureResponse) => {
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
   * Get fee structures by class
   * @param classId - The class ID
   * @returns Observable with array of fee structures for the class
   */
  getFeeStructuresByClass(classId: string): Observable<FeeStructure[]> {
    return this.http.get<FeeStructureResponse>(`${this.base}/fee-structures/class/${classId}`).pipe(
      map((res: any) => {
        // Handle nested API response format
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
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Toggle active status of a fee structure
   * @param id - The fee structure ID
   * @param data - Toggle active data
   * @returns Observable with updated fee structure
   */
  toggleActiveStatus(id: string, data?: ToggleActiveDto): Observable<FeeStructure> {
    return this.http.patch<FeeStructureResponse>(`${this.base}/fee-structures/${id}/toggle-active`, data || {}).pipe(
      map((res: FeeStructureResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as FeeStructure;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache())
    );
  }

  /**
   * Lock a fee structure
   * @param id - The fee structure ID
   * @returns Observable with updated fee structure
   */
  lockFeeStructure(id: string): Observable<FeeStructure> {
    return this.http.post<FeeStructureResponse>(`${this.base}/fee-structures/${id}/lock`, {}).pipe(
      map((res: FeeStructureResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as FeeStructure;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache())
    );
  }

  /**
   * Toggle lock status of a fee structure
   * @param id - The fee structure ID
   * @param data - Toggle lock data
   * @returns Observable with updated fee structure
   */
  toggleLockStatus(id: string, data?: ToggleLockDto): Observable<FeeStructure> {
    return this.http.patch<FeeStructureResponse>(`${this.base}/fee-structures/${id}/toggle-lock`, data || {}).pipe(
      map((res: FeeStructureResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data;
        }
        if (res && typeof res === 'object' && !Array.isArray(res) && !(res as any).success) {
          return res as unknown as FeeStructure;
        }
        throw new Error('Invalid response format');
      }),
      catchError((error) => this.handleError(error)),
      tap(() => this.clearCache())
    );
  }

  /**
   * Clear the fee structures cache
   * Call this when you know the cached data is stale
   */
  clearCache() {
    this.feeStructuresCache$ = null;
  }

  /**
   * Get active fee structures
   * @returns Observable with array of active fee structures
   */
  getActiveFeeStructures(): Observable<FeeStructure[]> {
    return this.getFeeStructures().pipe(
      map((feeStructures: FeeStructure[]) => feeStructures.filter(fs => fs.isActive))
    );
  }

  /**
   * Get unlocked fee structures
   * @returns Observable with array of unlocked fee structures
   */
  getUnlockedFeeStructures(): Observable<FeeStructure[]> {
    return this.getFeeStructures().pipe(
      map((feeStructures: FeeStructure[]) => feeStructures.filter(fs => !fs.isLocked))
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
      errorMessage = 'Invalid input data or validation failed';
    } else if (error.status === 401) {
      errorMessage = 'Missing or invalid authentication token';
    } else if (error.status === 403) {
      errorMessage = 'User doesn\'t have ADMIN role';
    } else if (error.status === 404) {
      errorMessage = 'Fee structure not found';
    } else if (error.status === 409) {
      errorMessage = 'Fee structure with the same name already exists for this class';
    } else if (error.status === 423) {
      errorMessage = 'Fee structure is locked and cannot be modified';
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
