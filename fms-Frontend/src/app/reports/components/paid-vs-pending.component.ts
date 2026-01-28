import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReportsService, ReportFilters, ReportResponse } from '../services/reports.service';
import { take, timeout } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-paid-vs-pending',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './paid-vs-pending.component.html',
  styleUrls: ['./paid-vs-pending.component.css']
})
export class PaidVsPendingComponent implements OnInit, AfterViewInit {
  reportData: any = {};
  loading = false;
  filterForm: FormGroup;
  showFilters = false;
  hasLoadedOnce = false;
  errorMessage = '';
  private readonly API_TIMEOUT = 30000; // 30 seconds timeout

  constructor(
    private reportsService: ReportsService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.filterForm = this.fb.group({
      fromDate: [''],
      toDate: ['']
    });
  }

  ngOnInit(): void {
    // Load data immediately on component initialization
    this.loadReport();
  }

  ngAfterViewInit(): void {
    // Ensure change detection runs after view is initialized
    if (!this.hasLoadedOnce) {
      this.cdr.detectChanges();
    }
  }

  loadReport(): void {
    // Clear previous error
    this.errorMessage = '';
    
    // Validate date range
    if (!this.validateDateRange()) {
      return;
    }
    
    this.loading = true;
    const filters: ReportFilters = {
      fromDate: this.filterForm.get('fromDate')?.value,
      toDate: this.filterForm.get('toDate')?.value
    };

    this.reportsService.getPaidVsPending(filters).pipe(
      take(1),
      timeout(this.API_TIMEOUT)
    ).subscribe({
      next: (response: ReportResponse<any>) => {
        this.reportData = response?.data || {};
        this.loading = false;
        this.hasLoadedOnce = true;
        // Force change detection to update the view
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error loading paid vs pending report:', error);
        
        // Handle timeout specifically
        if (error.name === 'TimeoutError') {
          this.errorMessage = 'Request timed out. Please check your date range and try again.';
        } else {
          this.errorMessage = 'Failed to load report data. Please try again.';
        }
        
        this.loading = false;
        this.hasLoadedOnce = true;
        this.cdr.detectChanges();
      }
    });
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  applyFilters(): void {
    // Validate before applying filters
    if (!this.validateDateRange()) {
      return;
    }
    this.loadReport();
  }

  validateDateRange(): boolean {
    const fromDate = this.filterForm.get('fromDate')?.value;
    const toDate = this.filterForm.get('toDate')?.value;
    
    // Clear previous error
    this.errorMessage = '';
    
    // Check if both dates are provided
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      
      // Check if from date is after to date
      if (from > to) {
        this.errorMessage = 'From Date cannot be after To Date. Please select a valid date range.';
        this.cdr.detectChanges();
        return false;
      }
      
      // Check if date range is too large (more than 1 year)
      const daysDiff = Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff > 365) {
        this.errorMessage = 'Date range cannot exceed 1 year. Please select a smaller range.';
        this.cdr.detectChanges();
        return false;
      }
    }
    
    return true;
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.errorMessage = '';
    this.loadReport();
  }

  exportReport(): void {
    console.log('Exporting paid vs pending report');
  }

  getTotalPaid(): number {
    return this.reportData.totalPaidAmount || 0;
  }

  getTotalPending(): number {
    return this.reportData.totalPendingAmount || 0;
  }

  getPercentagePaid(): number {
    return this.reportData.paidPercentage || 0;
  }

  getPercentagePending(): number {
    return this.reportData.pendingPercentage || 0;
  }
}
