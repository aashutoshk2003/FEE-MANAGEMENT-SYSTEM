import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreateAcademicYearRequest, UpdateAcademicYearRequest } from '../../../academic/models/academic-year.model';

@Component({
  selector: 'app-academic-year-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './academic-year-form-modal.component.html',
  styleUrls: ['./academic-year-form-modal.component.css']
})
export class AcademicYearFormModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() isEditMode = false;
  @Input() formData: CreateAcademicYearRequest | UpdateAcademicYearRequest = {
    name: '',
    startDate: new Date(),
    endDate: new Date()
  };
  @Input() isLoading = false;
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<CreateAcademicYearRequest | UpdateAcademicYearRequest>();

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      this.resetForm();
    }
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    this.save.emit(this.formData);
  }

  onBackdropClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.classList.contains('modal-backdrop') && !this.isLoading) {
      this.onClose();
    }
  }

  private resetForm() {
    if (!this.isEditMode) {
      this.formData = {
        name: '',
        startDate: new Date(),
        endDate: new Date()
      };
    }
  }

  // Helper method to format date for input[type="date"]
  formatDateForInput(date: Date | string): string {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  // Helper method to safely get date for input
  safeFormatDateForInput(date: Date | string | undefined): string {
    if (!date) {
      return new Date().toISOString().split('T')[0];
    }
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  // Update date from input[type="date"]
  updateStartDate(event: any) {
    this.formData.startDate = new Date(event.target.value);
  }

  updateEndDate(event: any) {
    this.formData.endDate = new Date(event.target.value);
  }
}
