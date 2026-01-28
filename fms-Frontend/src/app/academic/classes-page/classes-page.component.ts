import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClassService } from '../services/class.service';
import { AcademicYearService } from '../services/academic-year.service';
import { ToastService } from '../../core/services/toast.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, catchError } from 'rxjs';
import { Class, CreateClassRequest, UpdateClassRequest } from '../models/class.model';
import { AcademicYear } from '../models/academic-year.model';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { ClassFormModalComponent } from '../../shared/components/class-form-modal/class-form-modal.component';

@Component({
  selector: 'app-classes-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent, ClassFormModalComponent],
  templateUrl: './classes-page.component.html',
  styleUrls: ['./classes-page.component.css']
})
export class ClassesPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private router = inject(Router);
  classService = inject(ClassService);
  academicYearService = inject(AcademicYearService);
  toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);

  classes: Class[] = [];
  academicYears: AcademicYear[] = [];
  loading = true;
  
  // Form state
  showClassFormModal = false;
  isEditMode = false;
  formData: CreateClassRequest | UpdateClassRequest = {
    name: '',
    academicYearId: '',
    capacity: 0
  };
  editingClass: Class | null = null;
  
  // Delete confirmation modal state
  showDeleteModal = false;
  deleteModalLoading = false;
  classToDelete: Class | null = null;

  ngOnInit() {
    this.loadAcademicYears();
    this.loadClasses();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all classes
   */
  loadClasses() {
    this.loading = true;
    this.classService.getClasses().subscribe({
      next: (classes: Class[]) => {
        // Extract academicYearId from academicYear object if needed
        this.classes = (classes || []).map(cls => ({
          ...cls,
          academicYearId: cls.academicYearId || cls.academicYear?.id || ''
        })).sort((a, b) => a.name.localeCompare(b.name));
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading classes:', err);
        this.toast.showError(err.message || 'Failed to load classes');
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  /**
   * Load all academic years for dropdown
   */
  loadAcademicYears() {
    this.academicYearService.getAcademicYears().subscribe({
      next: (years: AcademicYear[]) => {
        this.academicYears = years || [];
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading academic years:', err);
        this.toast.showError(err.message || 'Failed to load academic years');
      }
    });
  }

  /**
   * Open create form modal
   */
  openCreateForm() {
    this.isEditMode = false;
    this.resetForm();
    this.showClassFormModal = true;
  }

  /**
   * Start editing a class
   */
  startEdit(cls: Class) {
    this.editingClass = { ...cls };
    this.formData = {
      name: cls.name,
      academicYearId: cls.academicYearId,
      capacity: cls.capacity
    };
    this.isEditMode = true;
    this.showClassFormModal = true;
  }

  /**
   * Close form modal
   */
  closeFormModal() {
    this.showClassFormModal = false;
    this.editingClass = null;
    this.resetForm();
  }

  /**
   * Reset form data
   */
  private resetForm() {
    this.formData = {
      name: '',
      academicYearId: '',
      capacity: 0
    };
  }

  /**
   * Handle form submission from modal
   */
  onFormSubmit(formData: CreateClassRequest | UpdateClassRequest) {
    if (this.isEditMode) {
      this.updateClass();
    } else {
      this.createClass();
    }
  }
  /**
   * Create a new class
   */
  createClass() {
    if (!this.formData.name?.trim()) {
      this.toast.showError('Class name is required');
      return;
    }

    if (!this.formData.academicYearId) {
      this.toast.showError('Academic year is required');
      return;
    }

    if (!this.formData.capacity || this.formData.capacity <= 0) {
      this.toast.showError('Capacity must be greater than 0');
      return;
    }

    const createData: CreateClassRequest = {
      name: this.formData.name.trim(),
      academicYearId: this.formData.academicYearId,
      capacity: this.formData.capacity
    };

    this.classService.createClass(createData).subscribe({
      next: () => {
        this.toast.showSuccess('Class created successfully');
        this.closeFormModal();
        this.loadClasses();
      },
      error: (err) => {
        console.error('Error creating class:', err);
        this.toast.showError(err.message || 'Failed to create class');
      }
    });
  }

  /**
   * Update a class
   */
  updateClass() {
    if (!this.editingClass || !this.formData.name?.trim()) {
      this.toast.showError('Class name is required');
      return;
    }

    if (!this.formData.academicYearId) {
      this.toast.showError('Academic year is required');
      return;
    }

    if (!this.formData.capacity || this.formData.capacity <= 0) {
      this.toast.showError('Capacity must be greater than 0');
      return;
    }

    const updateData: UpdateClassRequest = {
      name: this.formData.name.trim(),
      academicYearId: this.formData.academicYearId,
      capacity: this.formData.capacity
    };

    this.classService.updateClass(this.editingClass.id, updateData).subscribe({
      next: () => {
        this.toast.showSuccess('Class updated successfully');
        this.closeFormModal();
        this.loadClasses();
      },
      error: (err) => {
        console.error('Error updating class:', err);
        this.toast.showError(err.message || 'Failed to update class');
      }
    });
  }

  /**
   * Open delete confirmation modal
   */
  openDeleteModal(cls: Class) {
    this.classToDelete = cls;
    this.showDeleteModal = true;
  }

  /**
   * Close delete confirmation modal
   */
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.classToDelete = null;
    this.deleteModalLoading = false;
  }

  /**
   * Confirm and delete the class
   */
  confirmDeleteClass() {
    if (!this.classToDelete) return;
    
    this.deleteModalLoading = true;
    const classId = this.classToDelete.id;
    
    this.classService.deleteClass(classId).subscribe({
      next: (res) => {
        this.toast.showSuccess(res.message || 'Class deleted successfully');
        this.classes = this.classes.filter(cls => cls.id !== classId);
        this.closeDeleteModal();
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error deleting class:', err);
        this.toast.showError(err.message || 'Failed to delete class');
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
   * Get academic year name by ID
   */
  getAcademicYearName(academicYearId: string, cls?: Class): string {
    // First try to use the academicYear object from the class data
    if (cls?.academicYear?.name) {
      return cls.academicYear.name;
    }
    // Fallback to looking up in the academicYears array
    const year = this.academicYears.find(ay => ay.id === academicYearId);
    return year ? year.name : 'Unknown';
  }

  /**
   * Get status badge class
   */
  getStatusBadgeClass(cls: Class): string {
    if (cls.isActive) {
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }

  /**
   * Get status text
   */
  getStatusText(cls: Class): string {
    return cls.isActive ? 'Active' : 'Inactive';
  }

  /**
   * Calculate capacity percentage
   */
  getCapacityPercentage(cls: Class): number {
    if (cls.capacity === 0) return 0;
    return Math.round((cls.currentStrength / cls.capacity) * 100);
  }

  /**
   * Get capacity color based on percentage
   */
  getCapacityColor(cls: Class): string {
    const percentage = this.getCapacityPercentage(cls);
    if (percentage >= 90) return 'text-red-600 dark:text-red-400';
    if (percentage >= 75) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-green-600 dark:text-green-400';
  }
}
