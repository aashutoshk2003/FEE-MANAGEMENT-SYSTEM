import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeeStructureService } from '../services/fee-structure.service';
import { ClassService } from '../services/class.service';
import { ToastService } from '../../core/services/toast.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, catchError, of } from 'rxjs';
import { 
  FeeStructure, 
  CreateFeeStructureDto, 
  UpdateFeeStructureDto,
  ToggleActiveDto,
  ToggleLockDto
} from '../models/fee-structure.model';
import { Class } from '../models/class.model';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-fee-structures-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent],
  templateUrl: './fee-structures-page.component.html',
  styleUrls: ['./fee-structures-page.component.css']
})
export class FeeStructuresPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private router = inject(Router);
  feeStructureService = inject(FeeStructureService);
  classService = inject(ClassService);
  toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);

  feeStructures: FeeStructure[] = [];
  classes: Class[] = [];
  loading = true;
  
  // Form state
  showFeeStructureFormModal = false;
  isEditMode = false;
  formData: CreateFeeStructureDto | UpdateFeeStructureDto = {
    name: '',
    classId: '',
    tuitionFee: 0,
    labFee: 0,
    transportFee: 0,
    miscFee: 0
  };
  editingFeeStructure: FeeStructure | null = null;
  
  // Delete confirmation modal state
  showDeleteModal = false;
  deleteModalLoading = false;
  feeStructureToDelete: FeeStructure | null = null;


  ngOnInit() {
    this.loadClasses();
    this.loadFeeStructures();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadFeeStructures() {
    this.loading = true;
    this.feeStructureService.getFeeStructures()
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to load fee structures: ' + error.message);
          this.loading = false;
          return [];
        })
      )
      .subscribe((data) => {
        this.feeStructures = data;
        this.loading = false;
        this.cd.markForCheck();
      });
  }

  loadClasses() {
    this.classService.getActiveClasses()
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to load classes: ' + error.message);
          return [];
        })
      )
      .subscribe((data) => {
        this.classes = data;
        this.cd.markForCheck();
      });
  }

  openCreateModal() {
    this.isEditMode = false;
    this.formData = {
      name: '',
      classId: '',
      tuitionFee: 0,
      labFee: 0,
      transportFee: 0,
      miscFee: 0
    };
    this.editingFeeStructure = null;
    this.showFeeStructureFormModal = true;
  }

  openEditModal(feeStructure: FeeStructure) {
    if (feeStructure.isLocked) {
      this.toast.showInfo('This fee structure is locked and cannot be edited');
      return;
    }
    
    this.isEditMode = true;
    this.formData = {
      name: feeStructure.name,
      classId: feeStructure.class?.id || feeStructure.classId,
      tuitionFee: feeStructure.tuitionFee,
      labFee: feeStructure.labFee,
      transportFee: feeStructure.transportFee,
      miscFee: feeStructure.miscFee
    };
    this.editingFeeStructure = feeStructure;
    this.showFeeStructureFormModal = true;
  }

  closeModal() {
    this.showFeeStructureFormModal = false;
    this.isEditMode = false;
    this.editingFeeStructure = null;
    this.formData = {
      name: '',
      classId: '',
      tuitionFee: 0,
      labFee: 0,
      transportFee: 0,
      miscFee: 0
    };
  }

  calculateTotalFee(): number {
    const tuition = this.formData.tuitionFee || 0;
    const lab = this.formData.labFee || 0;
    const transport = this.formData.transportFee || 0;
    const misc = this.formData.miscFee || 0;
    return tuition + lab + transport + misc;
  }

  onSubmit() {
    if (!this.formData.name || !this.formData.classId) {
      this.toast.showError('Please fill in all required fields');
      return;
    }

    const totalFee = this.calculateTotalFee();
    const submitData = {
      ...this.formData,
      totalFee
    };

    if (this.isEditMode && this.editingFeeStructure) {
      this.updateFeeStructure(this.editingFeeStructure.id, submitData as UpdateFeeStructureDto);
    } else {
      this.createFeeStructure(submitData as CreateFeeStructureDto);
    }
  }

  createFeeStructure(data: CreateFeeStructureDto) {
    this.feeStructureService.createFeeStructure(data)
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to create fee structure: ' + error.message);
          return of(null);
        })
      )
      .subscribe((result) => {
        if (result) {
          this.toast.showSuccess('Fee structure created successfully');
          this.closeModal();
          this.loadFeeStructures();
        }
      });
  }

  updateFeeStructure(id: string, data: UpdateFeeStructureDto) {
    this.feeStructureService.updateFeeStructure(id, data)
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to update fee structure: ' + error.message);
          return of(null);
        })
      )
      .subscribe((result) => {
        if (result) {
          this.toast.showSuccess('Fee structure updated successfully');
          this.closeModal();
          this.loadFeeStructures();
        }
      });
  }

  openDeleteModal(feeStructure: FeeStructure) {
    if (feeStructure.isLocked) {
      this.toast.showInfo('This fee structure is locked and cannot be deleted');
      return;
    }
    
    this.feeStructureToDelete = feeStructure;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.feeStructureToDelete = null;
    this.deleteModalLoading = false;
  }

  confirmDelete() {
    if (!this.feeStructureToDelete) return;
    
    this.deleteModalLoading = true;
    this.feeStructureService.deleteFeeStructure(this.feeStructureToDelete.id)
      .pipe(
        catchError((error) => {
          let errorMessage = 'Failed to delete fee structure';
          
          // Handle specific foreign key constraint error
          if (error.message && error.message.includes('foreign key constraint') && error.message.includes('emi_schedules')) {
            errorMessage = 'Cannot delete this fee structure because it is associated with existing EMI schedules. Please delete the related EMI schedules first.';
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          this.toast.showError(errorMessage);
          this.deleteModalLoading = false;
          this.closeDeleteModal(); // Close modal on error
          this.cd.markForCheck();
          return of(null);
        })
      )
      .subscribe((result) => {
        this.deleteModalLoading = false;
        if (result) {
          this.toast.showSuccess('Fee structure deleted successfully');
          this.closeDeleteModal();
          this.loadFeeStructures();
        } else {
          // Modal stays open on error so user can see the error message
          this.cd.markForCheck();
        }
      });
  }

  toggleActiveStatus(feeStructure: FeeStructure) {
    const newStatus = !feeStructure.isActive;
    this.feeStructureService.toggleActiveStatus(feeStructure.id, { isActive: newStatus })
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to toggle active status: ' + error.message);
          return of(null);
        })
      )
      .subscribe((result) => {
        if (result) {
          this.toast.showSuccess(`Fee structure ${newStatus ? 'activated' : 'deactivated'} successfully`);
          this.loadFeeStructures();
        }
      });
  }

  toggleLockStatus(feeStructure: FeeStructure) {
    const newStatus = !feeStructure.isLocked;
    this.feeStructureService.toggleLockStatus(feeStructure.id, { isLocked: newStatus })
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to toggle lock status: ' + error.message);
          return of(null);
        })
      )
      .subscribe((result) => {
        if (result) {
          this.toast.showSuccess(`Fee structure ${newStatus ? 'locked' : 'unlocked'} successfully`);
          this.loadFeeStructures();
        }
      });
  }

  getClassName(classId: string): string {
    const cls = this.classes.find(c => c.id === classId);
    return cls ? cls.name : 'Unknown Class';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString();
  }

}
