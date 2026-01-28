import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcademicYearService } from '../services/academic-year.service';
import { ToastService } from '../../core/services/toast.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, catchError } from 'rxjs';
import { AcademicYear, CreateAcademicYearRequest, UpdateAcademicYearRequest } from '../models/academic-year.model';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { AcademicYearFormModalComponent } from '../../shared/components/academic-year-form-modal/academic-year-form-modal.component';

@Component({
  selector: 'app-academic-years-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent, AcademicYearFormModalComponent],
  templateUrl: './academic-years-page.component.html',
  styleUrls: ['./academic-years-page.component.css']
})
export class AcademicYearsPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private router = inject(Router);
  academicYearService = inject(AcademicYearService);
  toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);

  academicYears: AcademicYear[] = [];
  loading = true;
  
  // Form state
  showAcademicYearFormModal = false;
  isEditMode = false;
  formData: CreateAcademicYearRequest | UpdateAcademicYearRequest = {
    name: '',
    startDate: new Date(),
    endDate: new Date()
  };
  editingAcademicYear: AcademicYear | null = null;
  
  // Delete confirmation modal state
  showDeleteModal = false;
  deleteModalLoading = false;
  academicYearToDelete: AcademicYear | null = null;

  ngOnInit() {
    this.loadAcademicYears();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all academic years
   */
  loadAcademicYears() {
    this.loading = true;
    this.academicYearService.getAcademicYears().subscribe({
      next: (years: AcademicYear[]) => {
        this.academicYears = (years || []).sort((a, b) => {
          // Sort by start date in ascending order to maintain consistent positioning
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        });
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading academic years:', err);
        this.toast.showError(err.message || 'Failed to load academic years');
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  /**
   * Open create form modal
   */
  openCreateForm() {
    this.isEditMode = false;
    this.resetForm();
    this.showAcademicYearFormModal = true;
  }

  /**
   * Start editing an academic year
   */
  startEdit(academicYear: AcademicYear) {
    this.editingAcademicYear = { ...academicYear };
    this.formData = {
      name: academicYear.name,
      startDate: new Date(academicYear.startDate),
      endDate: new Date(academicYear.endDate)
    };
    this.isEditMode = true;
    this.showAcademicYearFormModal = true;
  }

  /**
   * Close form modal
   */
  closeFormModal() {
    this.showAcademicYearFormModal = false;
    this.editingAcademicYear = null;
    this.resetForm();
  }

  /**
   * Reset form data
   */
  private resetForm() {
    this.formData = {
      name: '',
      startDate: new Date(),
      endDate: new Date()
    };
  }

  /**
   * Validate academic year name format (YYYY-YYYY)
   */
  validateAcademicYearName(name: string): boolean {
    const regex = /^\d{4}-\d{4}$/;
    return regex.test(name);
  }

  /**
   * Handle form submission from modal
   */
  onFormSubmit(formData: CreateAcademicYearRequest | UpdateAcademicYearRequest) {
    if (this.isEditMode) {
      this.updateAcademicYear();
    } else {
      this.createAcademicYear();
    }
  }

  /**
   * Create a new academic year
   */
  createAcademicYear() {
    if (!this.formData.name?.trim()) {
      this.toast.showError('Academic year name is required');
      return;
    }

    if (!this.validateAcademicYearName(this.formData.name.trim())) {
      this.toast.showError('Academic year name must be in format YYYY-YYYY (e.g., 2024-2025)');
      return;
    }

    if (!this.formData.startDate || !this.formData.endDate) {
      this.toast.showError('Start date and end date are required');
      return;
    }

    if (new Date(this.formData.startDate) >= new Date(this.formData.endDate)) {
      this.toast.showError('End date must be after start date');
      return;
    }

    const createData: CreateAcademicYearRequest = {
      name: this.formData.name.trim(),
      startDate: this.formData.startDate,
      endDate: this.formData.endDate
    };

    this.academicYearService.createAcademicYear(createData).subscribe({
      next: () => {
        this.toast.showSuccess('Academic year created successfully');
        this.closeFormModal();
        this.loadAcademicYears();
      },
      error: (err) => {
        console.error('Error creating academic year:', err);
        this.toast.showError(err.message || 'Failed to create academic year');
      }
    });
  }

  /**
   * Update an academic year
   */
  updateAcademicYear() {
    if (!this.editingAcademicYear || !this.formData.name?.trim()) {
      this.toast.showError('Academic year name is required');
      return;
    }

    if (!this.validateAcademicYearName(this.formData.name.trim())) {
      this.toast.showError('Academic year name must be in format YYYY-YYYY (e.g., 2024-2025)');
      return;
    }

    if (!this.formData.startDate || !this.formData.endDate) {
      this.toast.showError('Start date and end date are required');
      return;
    }

    if (new Date(this.formData.startDate) >= new Date(this.formData.endDate)) {
      this.toast.showError('End date must be after start date');
      return;
    }

    const updateData: UpdateAcademicYearRequest = {
      name: this.formData.name.trim(),
      startDate: this.formData.startDate,
      endDate: this.formData.endDate
    };

    this.academicYearService.updateAcademicYear(this.editingAcademicYear.id, updateData).subscribe({
      next: () => {
        this.toast.showSuccess('Academic year updated successfully');
        this.closeFormModal();
        this.loadAcademicYears();
      },
      error: (err) => {
        console.error('Error updating academic year:', err);
        this.toast.showError(err.message || 'Failed to update academic year');
      }
    });
  }

  /**
   * Open delete confirmation modal
   */
  openDeleteModal(academicYear: AcademicYear) {
    this.academicYearToDelete = academicYear;
    this.showDeleteModal = true;
  }

  /**
   * Close delete confirmation modal
   */
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.academicYearToDelete = null;
    this.deleteModalLoading = false;
  }

  /**
   * Confirm and delete the academic year
   */
  confirmDeleteAcademicYear() {
    if (!this.academicYearToDelete) return;
    
    this.deleteModalLoading = true;
    const academicYearId = this.academicYearToDelete.id;
    
    this.academicYearService.deleteAcademicYear(academicYearId).subscribe({
      next: (res) => {
        this.toast.showSuccess(res.message || 'Academic year deleted successfully');
        this.academicYears = this.academicYears.filter(ay => ay.id !== academicYearId);
        this.closeDeleteModal();
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error deleting academic year:', err);
        this.toast.showError(err.message || 'Failed to delete academic year');
        this.deleteModalLoading = false;
        this.cd.detectChanges();
      },
      complete: () => {
        this.deleteModalLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  /**
   * Set academic year as active
   */
  setActiveAcademicYear(academicYear: AcademicYear) {
    this.academicYearService.setActiveAcademicYear(academicYear.id).subscribe({
      next: () => {
        this.toast.showSuccess(`${academicYear.name} is now active`);
        this.loadAcademicYears();
      },
      error: (err) => {
        console.error('Error setting active academic year:', err);
        this.toast.showError(err.message || 'Failed to set active academic year');
      }
    });
  }

  /**
   * Format date for display
   */
  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  /**
   * Check if academic year is currently active based on dates
   */
  isCurrentlyActive(academicYear: AcademicYear): boolean {
    const now = new Date();
    const startDate = new Date(academicYear.startDate);
    const endDate = new Date(academicYear.endDate);
    return now >= startDate && now <= endDate;
  }

  /**
   * Get status badge class
   */
  getStatusBadgeClass(academicYear: AcademicYear): string {
    if (academicYear.isActive) {
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    }
    if (this.isCurrentlyActive(academicYear)) {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }

  /**
   * Get status text
   */
  getStatusText(academicYear: AcademicYear): string {
    if (academicYear.isActive) return 'Active';
    if (this.isCurrentlyActive(academicYear)) return 'Current Period';
    return 'Inactive';
  }

  /**
   * Calculate duration between two dates in days
   */
  getDuration(startDate: Date | string, endDate: Date | string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }
}
