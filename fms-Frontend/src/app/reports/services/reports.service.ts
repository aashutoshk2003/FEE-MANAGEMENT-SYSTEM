import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ReportResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ReportFilters {
  fromDate?: string;
  toDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private baseUrl = environment.apiUrl || '/api';

  constructor(private http: HttpClient) {}

  private buildParams(filters?: ReportFilters): HttpParams {
    let params = new HttpParams();
    if (filters) {
      if (filters.fromDate) {
        params = params.set('fromDate', filters.fromDate);
      }
      if (filters.toDate) {
        params = params.set('toDate', filters.toDate);
      }
    }
    return params;
  }

  getStudentWiseFeeStatus(filters?: ReportFilters): Observable<ReportResponse<any[]>> {
    const params = this.buildParams(filters);
    return this.http.get<ReportResponse<any[]>>(`${this.baseUrl}/reports/student-wise-fee-status`, { params });
  }

  getClassWiseFeeCollection(filters?: ReportFilters): Observable<ReportResponse<any[]>> {
    const params = this.buildParams(filters);
    return this.http.get<ReportResponse<any[]>>(`${this.baseUrl}/reports/class-wise-fee-collection`, { params });
  }

  getAcademicYearSummary(filters?: ReportFilters): Observable<ReportResponse<any[]>> {
    const params = this.buildParams(filters);
    return this.http.get<ReportResponse<any[]>>(`${this.baseUrl}/reports/academic-year-summary`, { params });
  }

  getPaidVsPending(filters?: ReportFilters): Observable<ReportResponse<any[]>> {
    const params = this.buildParams(filters);
    return this.http.get<ReportResponse<any[]>>(`${this.baseUrl}/reports/paid-vs-pending`, { params });
  }

  getLateFeeCollection(filters?: ReportFilters): Observable<ReportResponse<any[]>> {
    const params = this.buildParams(filters);
    return this.http.get<ReportResponse<any[]>>(`${this.baseUrl}/reports/late-fee-collection`, { params });
  }

  getEMIOutstanding(filters?: ReportFilters): Observable<ReportResponse<any[]>> {
    const params = this.buildParams(filters);
    return this.http.get<ReportResponse<any[]>>(`${this.baseUrl}/reports/emi-outstanding`, { params });
  }
}
