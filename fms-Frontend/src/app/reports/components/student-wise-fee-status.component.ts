import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReportsService, ReportFilters, ReportResponse } from '../services/reports.service';
import { take, timeout } from 'rxjs/operators';
import { of } from 'rxjs';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-student-wise-fee-status',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './student-wise-fee-status.component.html',
  styleUrls: ['./student-wise-fee-status.component.css']
})
export class StudentWiseFeeStatusComponent implements OnInit, AfterViewInit {
  reportData: any[] = [];
  processedData: any[] = [];
  loading = false;
  exporting = false;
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

    this.reportsService.getStudentWiseFeeStatus(filters).pipe(
      take(1),
      timeout(this.API_TIMEOUT)
    ).subscribe({
      next: (response: ReportResponse<any[]>) => {
        this.reportData = response?.data || [];
        this.processedData = this.processReportData(this.reportData);
        this.loading = false;
        this.hasLoadedOnce = true;
        // Force change detection to update the view
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading student-wise fee status report:', error);
        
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

  processReportData(data: any[]): any[] {
    return data.map(item => {
      const pendingAmount = parseFloat(item.pendingAmount) || 0;
      const totalAmountPaid = parseFloat(item.totalAmountPaid) || 0;
      const totalFeeAmount = parseFloat(item.totalFeeAmount) || 0;
      
      // Determine status based on pending amount
      let status = 'PENDING';
      if (pendingAmount < 0) {
        status = 'OVERPAID';
      } else if (pendingAmount === 0 && totalAmountPaid > 0) {
        status = 'PAID';
      } else if (pendingAmount > 0 && totalAmountPaid > 0) {
        status = 'PARTIAL';
      }

      return {
        studentId: item.studentId,
        studentName: item.studentName,
        className: item.className || 'N/A', // Add className if available in API
        totalFee: totalFeeAmount,
        paidAmount: totalAmountPaid,
        pendingAmount: Math.abs(pendingAmount), // Show absolute value for display
        actualPendingAmount: pendingAmount, // Keep original for calculations
        status: status,
        lastPaymentDate: item.lastPaymentDate || new Date(), // Add if available
        paidEmiCount: item.paidEmiCount || '0',
        pendingEmiCount: item.pendingEmiCount || '0',
        partialEmiCount: item.partialEmiCount || '0'
      };
    });
  }

  exportReport(): void {
    if (!this.processedData || this.processedData.length === 0) {
      this.errorMessage = 'No data available to export';
      return;
    }

    this.exporting = true;
    this.errorMessage = '';

    try {
      // Prepare data for export
      const exportData = this.processedData.map(item => ({
        'Student Name': item.studentName,
        'Class': item.className,
        'Total Fee': item.totalFee,
        'Paid Amount': item.paidAmount,
        'Pending Amount': item.pendingAmount,
        'Status': item.status,
        'Last Payment Date': new Date(item.lastPaymentDate).toLocaleDateString(),
        'Paid EMI Count': item.paidEmiCount,
        'Pending EMI Count': item.pendingEmiCount
      }));

      // Create workbook
      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      
      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Student Fee Status');
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const fileName = `student-wise-fee-status-${timestamp}.xlsx`;
      
      // Export to Excel
      XLSX.writeFile(wb, fileName);
      
      console.log('Report exported successfully:', fileName);
    } catch (error) {
      console.error('Error exporting report:', error);
      this.errorMessage = 'Failed to export report. Please try again.';
    } finally {
      this.exporting = false;
      this.cdr.detectChanges();
    }
  }
}
