import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreateClassRequest, UpdateClassRequest } from '../../../academic/models/class.model';
import { AcademicYear } from '../../../academic/models/academic-year.model';

@Component({
  selector: 'app-class-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './class-form-modal.component.html',
  styleUrls: ['./class-form-modal.component.css']
})
export class ClassFormModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() isEditMode = false;
  @Input() formData: CreateClassRequest | UpdateClassRequest = {
    name: '',
    academicYearId: '',
    capacity: 0
  };
  @Input() academicYears: AcademicYear[] = [];
  @Input() isLoading = false;
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<CreateClassRequest | UpdateClassRequest>();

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
        academicYearId: '',
        capacity: 0
      };
    }
  }

  getAcademicYearName(academicYearId: string): string {
    const year = this.academicYears.find(ay => ay.id === academicYearId);
    return year ? year.name : 'Unknown';
  }
}
