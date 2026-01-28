import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { StudentService } from '../services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { Router } from '@angular/router';
import { Student, CreateStudentRequest, UpdateStudentRequest } from '../models/student.model';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { StudentFormModalComponent } from '../../shared/components/student-form-modal/student-form-modal.component';

@Component({
  selector: 'app-students-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent, StudentFormModalComponent],
  templateUrl: './students-page.component.html',
  styleUrls: ['./students-page.component.css']
})
export class StudentsPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private router = inject(Router);
  studentService = inject(StudentService);
  toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);

  students: Student[] = [];
  loading = true;
  searchQuery = '';
  
  // Form state
  showStudentFormModal = false;
  isEditMode = false;
  formData: CreateStudentRequest | UpdateStudentRequest = {
    firstName: '',
    lastName: '',
    dateOfBirth: new Date(),
    gender: 'MALE',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    status: 'ACTIVE' as const
  };
  editingStudent: Student | null = null;
  
  // Delete confirmation modal state
  showDeleteModal = false;
  deleteModalLoading = false;
  studentToDelete: Student | null = null;

  ngOnInit() {
    this.loadStudents();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all students
   */
  loadStudents() {
    this.loading = true;
    this.studentService.getStudents().subscribe({
      next: (students: Student[]) => {
        this.students = (students || []).sort((a, b) => 
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        );
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading students:', err);
        this.toast.showError(err.message || 'Failed to load students');
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  /**
   * Get filtered students based on search query
   */
  get filteredStudents(): Student[] {
    if (!this.searchQuery.trim()) {
      return this.students;
    }
    
    const query = this.searchQuery.toLowerCase();
    return this.students.filter(student =>
      student.firstName.toLowerCase().includes(query) ||
      student.lastName.toLowerCase().includes(query) ||
      student.studentId.toLowerCase().includes(query) ||
      student.guardianName.toLowerCase().includes(query) ||
      student.guardianEmail.toLowerCase().includes(query) ||
      student.guardianPhone.includes(query)
    );
  }

  /**
   * Open create form modal
   */
  openCreateForm() {
    this.isEditMode = false;
    this.resetForm();
    this.showStudentFormModal = true;
  }

  /**
   * Start editing a student
   */
  startEdit(student: Student) {
    this.editingStudent = { ...student };
    this.formData = {
      firstName: student.firstName,
      lastName: student.lastName,
      dateOfBirth: student.dateOfBirth,
      gender: student.gender,
      guardianName: student.guardianName,
      guardianPhone: student.guardianPhone,
      guardianEmail: student.guardianEmail,
      status: student.status
    };
    this.isEditMode = true;
    this.showStudentFormModal = true;
  }

  /**
   * Close form modal
   */
  closeFormModal() {
    this.showStudentFormModal = false;
    this.editingStudent = null;
    this.resetForm();
  }

  /**
   * Reset form data
   */
  private resetForm() {
    this.formData = {
      firstName: '',
      lastName: '',
      dateOfBirth: new Date(),
      gender: 'MALE',
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      status: 'ACTIVE' as const
    };
  }

  /**
   * Handle form submission from modal
   */
  onFormSubmit(formData: CreateStudentRequest | UpdateStudentRequest) {
    if (this.isEditMode) {
      this.updateStudent();
    } else {
      this.createStudent();
    }
  }

  /**
   * Create a new student
   */
  createStudent() {
    if (!this.formData.firstName?.trim()) {
      this.toast.showError('First name is required');
      return;
    }

    if (!this.formData.lastName?.trim()) {
      this.toast.showError('Last name is required');
      return;
    }

    if (!this.formData.guardianName?.trim()) {
      this.toast.showError('Guardian name is required');
      return;
    }

    if (!this.formData.guardianPhone?.trim()) {
      this.toast.showError('Guardian phone is required');
      return;
    }

    if (!this.formData.guardianEmail?.trim()) {
      this.toast.showError('Guardian email is required');
      return;
    }

    if (!this.formData.dateOfBirth) {
      this.toast.showError('Date of birth is required');
      return;
    }

    if (!this.formData.gender) {
      this.toast.showError('Gender is required');
      return;
    }

    const createData: CreateStudentRequest = {
      firstName: this.formData.firstName.trim(),
      lastName: this.formData.lastName.trim(),
      dateOfBirth: this.formData.dateOfBirth,
      gender: this.formData.gender,
      guardianName: this.formData.guardianName.trim(),
      guardianPhone: this.formData.guardianPhone.trim(),
      guardianEmail: this.formData.guardianEmail.trim()
    };

    this.studentService.createStudent(createData).subscribe({
      next: () => {
        this.toast.showSuccess('Student created successfully');
        this.closeFormModal();
        this.loadStudents();
      },
      error: (err) => {
        console.error('Error creating student:', err);
        this.toast.showError(err.message || 'Failed to create student');
      }
    });
  }

  /**
   * Update a student
   */
  updateStudent() {
    if (!this.editingStudent || !this.formData.firstName?.trim()) {
      this.toast.showError('First name is required');
      return;
    }

    if (!this.formData.lastName?.trim()) {
      this.toast.showError('Last name is required');
      return;
    }

    if (!this.formData.guardianName?.trim()) {
      this.toast.showError('Guardian name is required');
      return;
    }

    if (!this.formData.guardianPhone?.trim()) {
      this.toast.showError('Guardian phone is required');
      return;
    }

    if (!this.formData.guardianEmail?.trim()) {
      this.toast.showError('Guardian email is required');
      return;
    }

    const updateData: UpdateStudentRequest = {
      ...(this.formData.firstName && { firstName: this.formData.firstName.trim() }),
      ...(this.formData.lastName && { lastName: this.formData.lastName.trim() }),
      ...(this.formData.dateOfBirth && { dateOfBirth: this.formData.dateOfBirth }),
      ...(this.formData.gender && { gender: this.formData.gender }),
      ...(this.formData.guardianName && { guardianName: this.formData.guardianName.trim() }),
      ...(this.formData.guardianPhone && { guardianPhone: this.formData.guardianPhone.trim() }),
      ...(this.formData.guardianEmail && { guardianEmail: this.formData.guardianEmail.trim() }),
      ...(this.formData.status && { status: this.formData.status })
    };

    this.studentService.updateStudent(this.editingStudent.id, updateData).subscribe({
      next: () => {
        this.toast.showSuccess('Student updated successfully');
        this.closeFormModal();
        this.loadStudents();
      },
      error: (err) => {
        console.error('Error updating student:', err);
        this.toast.showError(err.message || 'Failed to update student');
      }
    });
  }

  /**
   * Open delete confirmation modal
   */
  openDeleteModal(student: Student) {
    this.studentToDelete = student;
    this.showDeleteModal = true;
  }

  /**
   * Close delete confirmation modal
   */
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.studentToDelete = null;
    this.deleteModalLoading = false;
  }

  /**
   * Confirm and delete the student
   */
  confirmDeleteStudent() {
    if (!this.studentToDelete) return;
    
    this.deleteModalLoading = true;
    const studentId = this.studentToDelete.id;
    
    this.studentService.deleteStudent(studentId).subscribe({
      next: (res) => {
        this.toast.showSuccess(res.message || 'Student deleted successfully');
        this.students = this.students.filter(student => student.id !== studentId);
        this.closeDeleteModal();
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error deleting student:', err);
        this.toast.showError(err.message || 'Failed to delete student');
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
   * Get status badge class
   */
  getStatusBadgeClass(student: Student): string {
    switch (student.status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  }

  /**
   * Get gender display text
   */
  getGenderDisplay(gender: string): string {
    switch (gender) {
      case 'MALE':
        return 'Male';
      case 'FEMALE':
        return 'Female';
      case 'OTHER':
        return 'Other';
      default:
        return gender;
    }
  }

  /**
   * Get gender icon
   */
  getGenderIcon(gender: string): string {
    switch (gender) {
      case 'MALE':
        return 'fas fa-mars text-blue-500';
      case 'FEMALE':
        return 'fas fa-venus text-pink-500';
      case 'OTHER':
        return 'fas fa-genderless text-purple-500';
      default:
        return 'fas fa-question text-gray-500';
    }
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
   * Calculate age from date of birth
   */
  calculateAge(dateOfBirth: Date | string): number {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
}
