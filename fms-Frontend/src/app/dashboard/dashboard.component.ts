import { Component, inject, OnDestroy, OnInit, signal, computed, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of, Subject, Subscription } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { catchError, filter, skip, takeUntil, switchMap, take } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';
import { ReportsService } from '../reports/services/reports.service';

export interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  totalFeeCollected: number;
  pendingFees: number;
  activeStudents: number;
  inactiveStudents: number;
  lateFeeCollection: number;
  emiOutstanding: number;
  todayPayments: number;
  monthlyRevenue: number;
  isLoading: boolean;
  lastUpdated: Date | null;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {

  // Main stats signal
  stats = signal<DashboardStats>({
    totalStudents: 0,
    totalClasses: 0,
    totalFeeCollected: 0,
    pendingFees: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    lateFeeCollection: 0,
    emiOutstanding: 0,
    todayPayments: 0,
    monthlyRevenue: 0,
    isLoading: false,
    lastUpdated: null
  });

  private router = inject(Router);
  private reportsService = inject(ReportsService);
  private sub: Subscription = new Subscription();
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.initializeDashboard();
    this.setupRouteTracking();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.sub.unsubscribe();
  }

  private initializeDashboard() {
    this.loadStats();
  }

  private setupRouteTracking() {
    this.sub.add(
      this.router.events
        .pipe(
          filter((e) => e instanceof NavigationEnd),
          takeUntil(this.destroy$)
        )
        .subscribe((e: any) => {
          if (e.urlAfterRedirects === '/dashboard' || e.url === '/dashboard') {
            this.loadStats();
          }
        })
    );
  }

  loadStats() {
    this.stats.update(prev => ({ ...prev, isLoading: true }));

    // Get real data from Reports API
    this.sub.add(
      forkJoin({
        academicSummary: this.reportsService.getAcademicYearSummary(), // For students
        classWiseData: this.reportsService.getClassWiseFeeCollection(), // For classes only
        paidVsPending: this.reportsService.getPaidVsPending(), // For fee data
        lateFeeCollection: this.reportsService.getLateFeeCollection(), // For late fees
        emiOutstanding: this.reportsService.getEMIOutstanding() // For EMI data
      }).subscribe({
        next: (responses: any) => {
          const academicData = responses.academicSummary.data || [];
          const classData = responses.classWiseData.data || [];
          const paymentData = responses.paidVsPending.data || [];
          const lateFeeData = responses.lateFeeCollection.data || [];
          const emiData = responses.emiOutstanding.data || [];

          // Extract students from academic summary data
          const totalStudents = academicData.reduce((sum: number, item: any) => {
            return sum + (parseInt(item.totalStudents) || 0);
          }, 0);

          // Calculate active and inactive students (mock data for now)
          const activeStudents = Math.floor(totalStudents * 0.85); // 85% active
          const inactiveStudents = totalStudents - activeStudents;

          // Extract classes from class-wise data - count unique classes only
          const totalClasses = classData.length; // Count unique classes

          // Extract data from payment data - handle the actual API response structure
          let totalFeeCollected = 0;
          let pendingFees = 0;
          let todayPayments = 0;
          let monthlyRevenue = 0;

          if (paymentData.length > 0) {
            // If paymentData is an array with the structure you provided
            const paymentSummary = paymentData[0]; // Take first item if it's a summary
            totalFeeCollected = parseFloat(paymentSummary?.totalPaidAmount) || 0;
            pendingFees = Math.abs(parseFloat(paymentSummary?.totalPendingAmount) || 0); // Handle negative values
            // Mock today's payments and monthly revenue
            todayPayments = Math.floor(totalFeeCollected * 0.05); // 5% of total collected today
            monthlyRevenue = Math.floor(totalFeeCollected * 0.3); // 30% of total collected this month
          } else if (responses.paidVsPending?.data) {
            // Handle case where data comes directly as object
            totalFeeCollected = parseFloat(responses.paidVsPending.data.totalPaidAmount) || 0;
            pendingFees = Math.abs(parseFloat(responses.paidVsPending.data.totalPendingAmount) || 0);
            todayPayments = Math.floor(totalFeeCollected * 0.05);
            monthlyRevenue = Math.floor(totalFeeCollected * 0.3);
          }

          // Extract late fee collection data
          let lateFeeCollection = 0;
          if (lateFeeData.length > 0) {
            lateFeeCollection = lateFeeData.reduce((sum: number, item: any) => {
              return sum + (parseFloat(item.lateFeeAmount) || 0);
            }, 0);
          }

          // Extract EMI outstanding data
          let emiOutstanding = 0;
          if (emiData.length > 0) {
            emiOutstanding = emiData.reduce((sum: number, item: any) => {
              return sum + (parseFloat(item.outstandingAmount) || 0);
            }, 0);
          }

          console.log('Dashboard data loaded:', {
            totalStudents,
            totalClasses,
            totalFeeCollected,
            pendingFees,
            activeStudents,
            inactiveStudents,
            lateFeeCollection,
            emiOutstanding,
            todayPayments,
            monthlyRevenue,
            academicData,
            classData,
            paymentData,
            lateFeeData,
            emiData
          });

          this.stats.set({
            totalStudents,
            totalClasses,
            totalFeeCollected,
            pendingFees,
            activeStudents,
            inactiveStudents,
            lateFeeCollection,
            emiOutstanding,
            todayPayments,
            monthlyRevenue,
            isLoading: false,
            lastUpdated: new Date()
          });
        },
        error: (error: any) => {
          console.error('Error loading dashboard stats:', error);
          this.stats.set({
            totalStudents: 0,
            totalClasses: 0,
            totalFeeCollected: 0,
            pendingFees: 0,
            activeStudents: 0,
            inactiveStudents: 0,
            lateFeeCollection: 0,
            emiOutstanding: 0,
            todayPayments: 0,
            monthlyRevenue: 0,
            isLoading: false,
            lastUpdated: new Date()
          });
        }
      })
    );
  }

  refreshDashboard() {
    this.loadStats();
  }

  // Helper method to format time since last update
  getTimeSinceLastUpdate(): string {
    const lastUpdated = this.stats().lastUpdated;
    if (!lastUpdated) return 'Never';

    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - lastUpdated.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  }
}