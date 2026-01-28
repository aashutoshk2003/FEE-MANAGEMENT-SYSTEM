import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { ReceiptByPaymentResponse } from '../models/receipt.model';

@Injectable({
  providedIn: 'root'
})
export class ReceiptService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  /**
   * Get receipt by payment ID
   * @param paymentId - The payment ID to get receipt for
   * @returns Observable with receipt data
   */
  getReceiptByPaymentId(paymentId: string): Observable<ReceiptByPaymentResponse> {
    return this.http.get<ReceiptByPaymentResponse>(`${this.base}/receipts/by-payment/${paymentId}`).pipe(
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
      errorMessage = 'Receipt not found for this payment';
    } else if (error.status === 500) {
      errorMessage = 'Unexpected server error';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('Receipt API Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
