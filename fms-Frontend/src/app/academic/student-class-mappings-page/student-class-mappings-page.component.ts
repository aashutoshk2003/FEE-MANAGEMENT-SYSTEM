import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { StudentClassMappingService } from '../services/student-class-mapping.service';
import { StudentService } from '../services/student.service';
import { ClassService } from '../services/class.service';
import { AcademicYearService } from '../services/academic-year.service';
import { ToastService } from '../../core/services/toast.service';
import { Router } from '@angular/router';
import { 
  StudentClassMapping, 
  CreateStudentClassMappingRequest,
  ClassStrength
} from '../models/student-class-mapping.model';
import { Student } from '../models/student.model';
import { Class } from '../models/class.model';
import { AcademicYear } from '../models/academic-year.model';

@Component({
  selector: 'app-student-class-mappings-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-class-mappings-page.component.html',
  styleUrls: ['./student-class-mappings-page.component.css']
})
export class StudentClassMappingsPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private router = inject(Router);
  mappingService = inject(StudentClassMappingService);
  studentService = inject(StudentService);
  classService = inject(ClassService);
  academicYearService = inject(AcademicYearService);
  toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);

  mappings: StudentClassMapping[] = [];
  students: Student[] = [];
  classes: Class[] = [];
  academicYears: AcademicYear[] = [];
  loading = true;
  
  // Form state
  showCreateForm = false;
  formData: CreateStudentClassMappingRequest = {
    studentId: '',
    classId: '',
    academicYearId: ''
  };
  

  // Class strength tracking
  classStrengths: { [key: string]: ClassStrength } = {};

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all required data
   */
  loadData() {
    this.loading = true;
    
    // Load all data in parallel
    this.mappingService.getAllMappings().subscribe({
      next: (mappings) => {
        this.mappings = mappings || [];
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error('Error loading mappings:', err);
        this.toast.showError(err.message || 'Failed to load mappings');
        this.checkLoadingComplete();
      }
    });

    this.studentService.getStudents().subscribe({
      next: (students) => {
        this.students = students || [];
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error('Error loading students:', err);
        this.toast.showError(err.message || 'Failed to load students');
        this.checkLoadingComplete();
      }
    });

    this.classService.getClasses().subscribe({
      next: (classes) => {
        this.classes = classes || [];
        // Load class strengths for all classes
        classes.forEach(cls => {
          this.loadClassStrength(cls.id);
        });
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error('Error loading classes:', err);
        this.toast.showError(err.message || 'Failed to load classes');
        this.checkLoadingComplete();
      }
    });

    this.academicYearService.getAcademicYears().subscribe({
      next: (academicYears) => {
        this.academicYears = academicYears || [];
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error('Error loading academic years:', err);
        this.toast.showError(err.message || 'Failed to load academic years');
        this.checkLoadingComplete();
      }
    });
  }

  /**
   * Check if all data is loaded
   */
  private checkLoadingComplete() {
    if (this.mappings.length >= 0 && this.students.length >= 0 && 
        this.classes.length >= 0 && this.academicYears.length >= 0) {
      this.loading = false;
      this.cd.detectChanges();
    }
  }

  /**
   * Load class strength
   */
  loadClassStrength(classId: string) {
    this.mappingService.getClassStrength(classId).subscribe({
      next: (strength) => {
        this.classStrengths[classId] = strength;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error loading class strength:', err);
      }
    });
  }

  /**
   * Get all mappings sorted by assigned date
   */
  get allMappings(): StudentClassMapping[] {
    return [...this.mappings].sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());
  }

  /**
   * Get student name from mapping (uses nested data if available)
   */
  getStudentName(mapping: StudentClassMapping): string {
    if (mapping.student) {
      return `${mapping.student.firstName} ${mapping.student.lastName}`;
    }
    const student = this.getStudentById(mapping.studentId);
    return student ? `${student.firstName} ${student.lastName}` : 'Unknown Student';
  }

  /**
   * Get student ID from mapping (uses nested data if available)
   */
  getStudentStudentId(mapping: StudentClassMapping): string {
    if (mapping.student) {
      return mapping.student.studentId;
    }
    const student = this.getStudentById(mapping.studentId);
    return student?.studentId || '';
  }

  /**
   * Get student initials from mapping (uses nested data if available)
   */
  getStudentInitials(mapping: StudentClassMapping): string {
    if (mapping.student) {
      return `${mapping.student.firstName.charAt(0)}${mapping.student.lastName.charAt(0)}`;
    }
    const student = this.getStudentById(mapping.studentId);
    return student ? `${student.firstName.charAt(0)}${student.lastName.charAt(0)}` : '??';
  }

  /**
   * Get class name from mapping (uses nested data if available)
   */
  getClassName(mapping: StudentClassMapping): string {
    if (mapping.class) {
      return mapping.class.name;
    }
    const cls = this.getClassById(mapping.classId);
    return cls?.name || 'Unknown Class';
  }

  /**
   * Get class capacity from mapping (uses nested data if available)
   */
  getClassCapacity(mapping: StudentClassMapping): number {
    if (mapping.class) {
      return mapping.class.capacity;
    }
    const cls = this.getClassById(mapping.classId);
    return cls?.capacity || 0;
  }

  /**
   * Get class current strength from mapping (uses nested data if available)
   */
  getClassCurrentStrength(mapping: StudentClassMapping): number {
    if (mapping.class) {
      return mapping.class.currentStrength;
    }
    const cls = this.getClassById(mapping.classId);
    return cls?.currentStrength || 0;
  }

  /**
   * Get academic year name from mapping (uses nested data if available)
   */
  getAcademicYearName(mapping: StudentClassMapping): string {
    if (mapping.academicYear) {
      return mapping.academicYear.name;
    }
    const year = this.getAcademicYearById(mapping.academicYearId);
    return year?.name || 'Unknown Year';
  }

  /**
   * Get student by ID (fallback for when nested data is not available)
   */
  getStudentById(studentId: string): Student | undefined {
    return this.students.find(s => s.id === studentId);
  }

  /**
   * Get class by ID (fallback for when nested data is not available)
   */
  getClassById(classId: string): Class | undefined {
    return this.classes.find(c => c.id === classId);
  }

  /**
   * Get academic year by ID (fallback for when nested data is not available)
   */
  getAcademicYearById(academicYearId: string): AcademicYear | undefined {
    return this.academicYears.find(ay => ay.id === academicYearId);
  }

  /**
   * Open create form
   */
  openCreateForm() {
    this.resetForm();
    this.showCreateForm = true;
  }

  /**
   * Close create form
   */
  closeCreateForm() {
    this.showCreateForm = false;
    this.resetForm();
  }

  /**
   * Reset form data
   */
  private resetForm() {
    this.formData = {
      studentId: '',
      classId: '',
      academicYearId: ''
    };
  }

  /**
   * Create new mapping
   */
  createMapping() {
    if (!this.formData.studentId) {
      this.toast.showError('Student is required');
      return;
    }

    if (!this.formData.classId) {
      this.toast.showError('Class is required');
      return;
    }

    if (!this.formData.academicYearId) {
      this.toast.showError('Academic year is required');
      return;
    }

    this.mappingService.createMapping(this.formData).subscribe({
      next: () => {
        this.toast.showSuccess('Student mapped to class successfully');
        this.closeCreateForm();
        this.loadData();
      },
      error: (err) => {
        console.error('Error creating mapping:', err);
        this.toast.showError(err.message || 'Failed to map student to class');
      }
    });
  }

  /**
   * Sync class strength
   */
  syncClassStrength(classId: string) {
    const cls = this.getClassById(classId);
    if (!cls) return;

    this.mappingService.syncClassStrength(classId).subscribe({
      next: (res) => {
        this.toast.showSuccess(res.message || 'Class strength synchronized successfully');
        this.loadClassStrength(classId);
        // Reload classes to get updated strength
        this.classService.getClasses().subscribe({
          next: (classes) => {
            this.classes = classes || [];
          }
        });
      },
      error: (err) => {
        console.error('Error syncing class strength:', err);
        this.toast.showError(err.message || 'Failed to sync class strength');
      }
    });
  }


  /**
   * Get status badge class
   */
  getStatusBadgeClass(isActive: boolean): string {
    return isActive 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }

  /**
   * Format date for display
   */
  formatDate(date: Date | string): string {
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
   * Get active students only
   */
  get activeStudents(): Student[] {
    return this.students.filter(s => s.status === 'ACTIVE');
  }

  /**
   * Get active classes only
   */
  get activeClasses(): Class[] {
    return this.classes.filter(c => c.isActive);
  }

  /**
   * Get active academic years only
   */
  get activeAcademicYears(): AcademicYear[] {
    return this.academicYears.filter(ay => ay.isActive);
  }
}
