import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { 
  CreatePaymentDto,
  PaymentResponse,
  PaymentApiResponse,
  PaymentListResponse,
  PaymentQueryParams
} from '../models/payment.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  /**
   * Get all payments with pagination and filtering
   * @param params - Query parameters for pagination and filtering
   * @returns Observable with paginated payment list
   */
  getAllPayments(params?: PaymentQueryParams): Observable<PaymentListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const url = queryParams.toString() 
      ? `${this.base}/payments?${queryParams.toString()}`
      : `${this.base}/payments`;
      
    return this.http.get<PaymentListResponse>(url).pipe(
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Create a new payment
   * @param data - Payment creation data
   * @returns Observable with created payment
   */
  createPayment(data: CreatePaymentDto): Observable<PaymentResponse> {
    return this.http.post<PaymentApiResponse>(`${this.base}/payments`, data).pipe(
      map((res: PaymentApiResponse) => {
        if (res.success && res.data) {
          return res.data;
        }
        throw new Error(res.message || 'Failed to create payment');
      }),
      catchError((error) => this.handleError(error))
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
    
    console.error('Payment API Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
