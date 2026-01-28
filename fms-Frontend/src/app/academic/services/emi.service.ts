import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { 
  EMISchedule,
  GenerateEMIDto,
  EMIScheduleResponseDto,
  EMISummary,
  EMIResponse,
  EMIError,
  EMIPlan,
  EMIStatus,
  LateFeeType,
  ApplyFlatLateFeeDto,
  ApplyPercentageLateFeeDto,
  LateFeeResponse,
  TotalPayableResponse,
  OverdueCheckResponse
} from '../models/emi.model';

@Injectable({
  providedIn: 'root'
})
export class EMIService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  /**
   * Generate EMI schedule for a student
   * @param data - EMI generation data
   * @returns Observable with generated EMI schedules
   */
  generateEMISchedule(data: GenerateEMIDto): Observable<EMIScheduleResponseDto[]> {
    return this.http.post<EMIResponse>(`${this.base}/fees/emi/generate`, data).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data as EMIScheduleResponseDto[];
        }
        throw new Error(res.message || 'Failed to generate EMI schedule');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Regenerate EMI schedule (deletes existing and creates new)
   * @param data - EMI generation data
   * @returns Observable with regenerated EMI schedules
   */
  regenerateEMISchedule(data: GenerateEMIDto): Observable<EMIScheduleResponseDto[]> {
    return this.http.post<EMIResponse>(`${this.base}/fees/emi/regenerate`, data).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data as EMIScheduleResponseDto[];
        }
        throw new Error(res.message || 'Failed to regenerate EMI schedule');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get EMI schedules for a specific student
   * @param studentId - Student ID
   * @param academicYearId - Optional academic year ID filter
   * @returns Observable with student EMI schedules
   */
  getStudentEMISchedules(studentId: string, academicYearId?: string): Observable<EMIScheduleResponseDto[]> {
    const params = academicYearId ? `?academicYearId=${academicYearId}` : '';
    return this.http.get<EMIResponse>(`${this.base}/fees/emi/student/${studentId}${params}`).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data as EMIScheduleResponseDto[];
        }
        throw new Error(res.message || 'Failed to get student EMI schedules');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get EMI schedules for a class and academic year
   * @param classId - Class ID
   * @param academicYearId - Academic year ID
   * @returns Observable with class EMI schedules
   */
  getClassEMISchedules(classId: string, academicYearId: string): Observable<EMIScheduleResponseDto[]> {
    return this.http.get<EMIResponse>(`${this.base}/fees/emi/class/${classId}/academic-year/${academicYearId}`).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data as EMIScheduleResponseDto[];
        }
        throw new Error(res.message || 'Failed to get class EMI schedules');
      }),
      catchError((error) => this.handleError(error))
    );
  }


  /**
   * Get EMI payment summary for a student
   * @param studentId - Student ID
   * @param academicYearId - Academic year ID
   * @returns Observable with EMI summary
   */
  getStudentEMISummary(studentId: string, academicYearId: string): Observable<EMISummary> {
    return this.http.get<EMIResponse>(`${this.base}/fees/emi/student/${studentId}/summary/${academicYearId}`).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data as EMISummary;
        }
        throw new Error(res.message || 'Failed to get EMI summary');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get EMI plan display name
   * @param plan - EMI plan enum
   * @returns Display string
   */
  getEMIPlanDisplay(plan: EMIPlan): string {
    switch (plan) {
      case EMIPlan.THREE_MONTHS:
        return '3 Months';
      case EMIPlan.SIX_MONTHS:
        return '6 Months';
      case EMIPlan.NINE_MONTHS:
        return '9 Months';
      default:
        return 'Unknown';
    }
  }

  /**
   * Get EMI status display name
   * @param status - EMI status enum
   * @returns Display string
   */
  getEMIStatusDisplay(status: EMIStatus): string {
    switch (status) {
      case EMIStatus.PENDING:
        return 'Pending';
      case EMIStatus.PARTIAL:
        return 'Partial';
      case EMIStatus.PAID:
        return 'Paid';
      default:
        return 'Unknown';
    }
  }

  /**
   * Get status color class for UI
   * @param status - EMI status enum
   * @returns CSS class name
   */
  getStatusColorClass(status: EMIStatus): string {
    switch (status) {
      case EMIStatus.PENDING:
        return 'status-pending';
      case EMIStatus.PARTIAL:
        return 'status-partial';
      case EMIStatus.PAID:
        return 'status-paid';
      default:
        return 'status-unknown';
    }
  }

  /**
   * Calculate total amount from EMI schedules
   * @param schedules - Array of EMI schedules
   * @returns Total amount
   */
  calculateTotalAmount(schedules: EMIScheduleResponseDto[]): number {
    return schedules.reduce((total, schedule) => {
      return total + parseFloat(schedule.installmentAmount);
    }, 0);
  }

  /**
   * Calculate total paid amount from EMI schedules
   * @param schedules - Array of EMI schedules
   * @returns Total paid amount
   */
  calculateTotalPaid(schedules: EMIScheduleResponseDto[]): number {
    return schedules.reduce((total, schedule) => {
      return total + parseFloat(schedule.paidAmount);
    }, 0);
  }

  // Late Fee Methods

  /**
   * Apply flat late fee to EMI schedule
   * @param emiScheduleId - EMI schedule ID
   * @param data - Flat late fee data
   * @returns Observable with created late fee
   */
  applyFlatLateFee(emiScheduleId: string, data: ApplyFlatLateFeeDto): Observable<LateFeeResponse> {
    return this.http.post<EMIResponse>(`${this.base}/fees/late-fees/apply-flat/${emiScheduleId}`, data).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data as unknown as LateFeeResponse;
        }
        throw new Error(res.message || 'Failed to apply flat late fee');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Apply percentage late fee to EMI schedule
   * @param emiScheduleId - EMI schedule ID
   * @param data - Percentage late fee data
   * @returns Observable with created late fee
   */
  applyPercentageLateFee(emiScheduleId: string, data: ApplyPercentageLateFeeDto): Observable<LateFeeResponse> {
    return this.http.post<EMIResponse>(`${this.base}/fees/late-fees/apply-percentage/${emiScheduleId}`, data).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data as unknown as LateFeeResponse;
        }
        throw new Error(res.message || 'Failed to apply percentage late fee');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get unpaid late fees for EMI schedule
   * @param emiScheduleId - EMI schedule ID
   * @returns Observable with unpaid late fees
   */
  getUnpaidLateFees(emiScheduleId: string): Observable<LateFeeResponse[]> {
    return this.http.get<EMIResponse>(`${this.base}/fees/late-fees/unpaid/${emiScheduleId}`).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && Array.isArray(res.data)) {
          return res.data as unknown as LateFeeResponse[];
        }
        throw new Error(res.message || 'Failed to get unpaid late fees');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Mark late fee as paid
   * @param lateFeeId - Late fee ID
   * @returns Observable with updated late fee
   */
  markLateFeeAsPaid(lateFeeId: string): Observable<LateFeeResponse> {
    return this.http.post<EMIResponse>(`${this.base}/fees/late-fees/mark-paid/${lateFeeId}`, {}).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data as unknown as LateFeeResponse;
        }
        throw new Error(res.message || 'Failed to mark late fee as paid');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Calculate total payable amount for EMI schedule
   * @param emiScheduleId - EMI schedule ID
   * @returns Observable with total payable details
   */
  calculateTotalPayable(emiScheduleId: string): Observable<TotalPayableResponse> {
    return this.http.get<EMIResponse>(`${this.base}/fees/late-fees/calculate-total/${emiScheduleId}`).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data as unknown as TotalPayableResponse;
        }
        throw new Error(res.message || 'Failed to calculate total payable');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Check if EMI schedule is overdue
   * @param emiScheduleId - EMI schedule ID
   * @returns Observable with overdue status
   */
  checkOverdueEMI(emiScheduleId: string): Observable<OverdueCheckResponse> {
    return this.http.get<EMIResponse>(`${this.base}/fees/late-fees/check-overdue/${emiScheduleId}`).pipe(
      map((res: EMIResponse) => {
        if (res.success && res.data && !Array.isArray(res.data)) {
          return res.data as unknown as OverdueCheckResponse;
        }
        throw new Error(res.message || 'Failed to check overdue status');
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Get late fee type display name
   * @param type - Late fee type enum
   * @returns Display string
   */
  getLateFeeTypeDisplay(type: string): string {
    switch (type) {
      case 'FLAT':
        return 'Flat Amount';
      case 'PERCENTAGE':
        return 'Percentage';
      default:
        return 'Unknown';
    }
  }

  /**
   * Get payment status display name
   * @param isPaid - Payment status
   * @returns Display string
   */
  getPaymentStatusDisplay(isPaid: boolean): string {
    return isPaid ? 'Paid' : 'Unpaid';
  }

  /**
   * Get status color class for late fee UI
   * @param isPaid - Payment status
   * @returns CSS class name
   */
  getLateFeeStatusColorClass(isPaid: boolean): string {
    return isPaid ? 'status-paid' : 'status-unpaid';
  }

  /**
   * Calculate total late fees from array
   * @param lateFees - Array of late fees
   * @returns Total late fees amount
   */
  calculateTotalLateFees(lateFees: LateFeeResponse[]): number {
    return lateFees.reduce((total, lateFee) => {
      return total + parseFloat(lateFee.calculatedLateFee.toString());
    }, 0);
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
      errorMessage = 'User doesn\'t have required permissions';
    } else if (error.status === 404) {
      errorMessage = 'Requested resource not found';
    } else if (error.status === 500) {
      errorMessage = 'Unexpected server error';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('EMI API Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
