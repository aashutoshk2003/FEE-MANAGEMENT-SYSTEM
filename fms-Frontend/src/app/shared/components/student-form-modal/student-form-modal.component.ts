import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreateStudentRequest, UpdateStudentRequest } from '../../../academic/models/student.model';

@Component({
  selector: 'app-student-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-form-modal.component.html',
  styleUrls: ['./student-form-modal.component.css']
})
export class StudentFormModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() isEditMode = false;
  @Input() formData: CreateStudentRequest | UpdateStudentRequest = {
    firstName: '',
    lastName: '',
    dateOfBirth: new Date(),
    gender: 'MALE',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    status: 'ACTIVE'
  };
  @Input() isLoading = false;
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<CreateStudentRequest | UpdateStudentRequest>();

  genders = ['MALE', 'FEMALE', 'OTHER'];
  statusOptions = ['ACTIVE', 'INACTIVE'];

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
        firstName: '',
        lastName: '',
        dateOfBirth: new Date(),
        gender: 'MALE',
        guardianName: '',
        guardianPhone: '',
        guardianEmail: ''
      };
    }
  }

  // Format date for input field (YYYY-MM-DD)
  formatDateForInput(date: Date | string | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Handle date change from input
  onDateChange(event: any) {
    this.formData.dateOfBirth = new Date(event.target.value);
  }
}
