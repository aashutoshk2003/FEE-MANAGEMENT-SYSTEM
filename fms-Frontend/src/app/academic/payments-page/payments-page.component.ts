import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { PaymentService } from '../services/payment.service';
import { ReceiptService } from '../services/receipt.service';
import { ToastService } from '../../core/services/toast.service';
import { PaymentResponse, PaymentQueryParams, PaymentMode } from '../models/payment.model';

@Component({
  selector: 'app-payments-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payments-page.component.html',
  styleUrls: ['./payments-page.component.css']
})
export class PaymentsPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  paymentService = inject(PaymentService);
  receiptService = inject(ReceiptService);
  toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  

  payments: PaymentResponse[] = [];
  loading = false;
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  totalPages = 0;
  
  // Filtering
  searchQuery = '';
  selectedPaymentMode: PaymentMode | '' = '';
  selectedStudentId = '';
  startDate = '';
  endDate = '';
  
  // Sorting
  sortBy = 'paymentDate';
  sortOrder: 'ASC' | 'DESC' = 'DESC';
  
  // Payment mode options
  paymentModes = Object.values(PaymentMode);

  ngOnInit() {
    this.loadPayments();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load payments with current filters and pagination
   */
  loadPayments() {
    this.loading = true;
    
    const params: PaymentQueryParams = {
      page: this.currentPage,
      limit: this.itemsPerPage,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder
    };
    
    // Add filters if they have values
    if (this.selectedStudentId.trim()) {
      params.studentId = this.selectedStudentId.trim();
    }
    
    if (this.selectedPaymentMode) {
      params.paymentMode = this.selectedPaymentMode;
    }
    
    if (this.startDate) {
      params.startDate = this.startDate;
    }
    
    if (this.endDate) {
      params.endDate = this.endDate;
    }
    
    this.paymentService.getAllPayments(params).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.payments = response.data.payments || [];
          this.totalItems = response.data.total || 0;
          this.totalPages = response.data.totalPages || 0;
          this.currentPage = response.data.page || 1;
        } else {
          this.payments = [];
          this.totalItems = 0;
          this.totalPages = 0;
          this.toast.showError(response.message || 'Failed to load payments');
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading payments:', err);
        this.toast.showError(err.message || 'Failed to load payments');
        this.payments = [];
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Handle page change
   */
  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadPayments();
    }
  }

  /**
   * Handle items per page change
   */
  onItemsPerPageChange() {
    this.currentPage = 1;
    this.loadPayments();
  }

  /**
   * Handle sort change
   */
  onSortChange(field: string) {
    if (this.sortBy === field) {
      // Toggle sort order
      this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    } else {
      // Change sort field and default to DESC
      this.sortBy = field;
      this.sortOrder = 'DESC';
    }
    this.currentPage = 1;
    this.loadPayments();
  }

  /**
   * Apply filters
   */
  applyFilters() {
    this.currentPage = 1;
    this.loadPayments();
  }

  /**
   * Clear all filters
   */
  clearFilters() {
    this.searchQuery = '';
    this.selectedPaymentMode = '';
    this.selectedStudentId = '';
    this.startDate = '';
    this.endDate = '';
    this.currentPage = 1;
    this.loadPayments();
  }

  /**
   * Get filtered payments based on search query
   */
  get filteredPayments(): PaymentResponse[] {
    if (!this.searchQuery.trim()) {
      return this.payments;
    }
    
    const query = this.searchQuery.toLowerCase();
    return this.payments.filter(payment =>
      payment.studentId.toLowerCase().includes(query) ||
      payment.emiScheduleId.toLowerCase().includes(query) ||
      payment.transactionId?.toLowerCase().includes(query) ||
      payment.amountPaid.toString().includes(query)
    );
  }

  /**
   * Get payment mode display text
   */
  getPaymentModeDisplay(mode: PaymentMode): string {
    switch (mode) {
      case PaymentMode.CASH:
        return 'Cash';
      case PaymentMode.CARD:
        return 'Card';
      case PaymentMode.BANK_TRANSFER:
        return 'Bank Transfer';
      case PaymentMode.UPI:
        return 'UPI';
      default:
        return mode;
    }
  }

  /**
   * Get payment mode icon
   */
  getPaymentModeIcon(mode: PaymentMode): string {
    switch (mode) {
      case PaymentMode.CASH:
        return 'fas fa-money-bill-wave text-green-500';
      case PaymentMode.CARD:
        return 'fas fa-credit-card text-blue-500';
      case PaymentMode.BANK_TRANSFER:
        return 'fas fa-university text-purple-500';
      case PaymentMode.UPI:
        return 'fas fa-mobile-alt text-orange-500';
      default:
        return 'fas fa-question text-gray-500';
    }
  }

  /**
   * Format date for display
   */
  formatDate(date: string): string {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Format currency
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  /**
   * Get sort icon for field
   */
  getSortIcon(field: string): string {
    if (this.sortBy !== field) {
      return 'fas fa-sort text-gray-400';
    }
    return this.sortOrder === 'ASC' ? 'fas fa-sort-up text-indigo-600' : 'fas fa-sort-down text-indigo-600';
  }

  /**
   * Get pagination page numbers
   */
  getPaginationPages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
      const end = Math.min(this.totalPages, start + maxVisible - 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  }

  /**
   * Get the maximum item number for pagination display
   */
  getMaxItemNumber(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
  }

  /**
   * Track by function for ngFor to improve performance
   */
  trackByPayment(index: number, payment: PaymentResponse): string {
    return payment.id;
  }

  /**
   * Download file directly from local file system
   * @param paymentId - The payment ID to construct filename
   */
  downloadDirectFile(paymentId: string) {
    // Construct the filename based on payment ID pattern
    // Adjust this pattern based on your actual file naming convention
    const fileName = `FMS_2025-2026_10_${paymentId.padStart(6, '0')}.pdf`;
    
    // For local development using file protocol
    const fileUrl = `file:///F:/Project/FMS/fms-backend/uploads/receipts/${fileName}`;
    
    // Create download link
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    this.toast.showSuccess('Download initiated. Check your downloads folder.');
  }


}
