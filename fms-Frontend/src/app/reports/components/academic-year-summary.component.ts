import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ReportsService, ReportFilters, ReportResponse } from '../services/reports.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-academic-year-summary',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './academic-year-summary.component.html',
  styleUrls: ['./academic-year-summary.component.css']
})
export class AcademicYearSummaryComponent implements OnInit, AfterViewInit {
  reportData: any[] = [];
  loading = false;
  filterForm: FormGroup;
  showFilters = false;
  hasLoadedOnce = false;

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
    this.loading = true;
    const filters: ReportFilters = {
      fromDate: this.filterForm.get('fromDate')?.value,
      toDate: this.filterForm.get('toDate')?.value
    };

    this.reportsService.getAcademicYearSummary(filters).pipe(take(1)).subscribe({
      next: (response: ReportResponse<any[]>) => {
        this.reportData = response?.data || [];
        this.loading = false;
        this.hasLoadedOnce = true;
        // Force change detection to update the view
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading academic year summary report:', error);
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
    this.loadReport();
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.loadReport();
  }

  exportReport(): void {
    console.log('Exporting academic year summary report');
  }
}
