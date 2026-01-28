import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EMIService } from '../services/emi.service';
import { PaymentService } from '../services/payment.service';
import { FeeStructureService } from '../services/fee-structure.service';
import { ClassService } from '../services/class.service';
import { StudentService } from '../services/student.service';
import { AcademicYearService } from '../services/academic-year.service';
import { ToastService } from '../../core/services/toast.service';
import { FormsModule } from '@angular/forms';
import { Subject, catchError, of } from 'rxjs';
import { 
  FeeStructure
} from '../models/fee-structure.model';
import { Class } from '../models/class.model';
import { Student } from '../models/student.model';
import { AcademicYear } from '../models/academic-year.model';
import { 
  EMIScheduleResponseDto, 
  GenerateEMIDto, 
  EMIPlan, 
  EMIStatus,
  EMISummary,
  LateFeeResponse,
  ApplyFlatLateFeeDto,
  ApplyPercentageLateFeeDto,
  TotalPayableResponse,
  OverdueCheckResponse
} from '../models/emi.model';
import { 
  CreatePaymentDto,
  PaymentMode
} from '../models/payment.model';

@Component({
  selector: 'app-emi-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './emi-page.component.html',
  styleUrls: ['./emi-page.component.css']
})
export class EMIPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  emiService = inject(EMIService);
  paymentService = inject(PaymentService);
  feeStructureService = inject(FeeStructureService);
  classService = inject(ClassService);
  studentService = inject(StudentService);
  academicYearService = inject(AcademicYearService);
  toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);

  feeStructures: FeeStructure[] = [];
  classes: Class[] = [];
  students: Student[] = [];
  academicYears: AcademicYear[] = [];
  loading = true;
  
  // EMI related state
  showEMIModal = false;
  showEMISchedulesModal = false;
  showPaymentModal = false;
  selectedFeeStructure: FeeStructure | null = null;
  selectedStudent: Student | null = null;
  selectedAcademicYear: string | null = null;
  emiSchedules: EMIScheduleResponseDto[] = [];
  emiSummary: EMISummary | null = null;
  emiLoading = false;
  
  // EMI form data
  emiFormData: GenerateEMIDto = {
    studentId: '',
    classId: '',
    academicYearId: '',
    feeStructureId: '',
    emiPlan: EMIPlan.THREE_MONTHS,
    assignmentDate: new Date()
  };
  
  // Payment form data
  paymentFormData: CreatePaymentDto = {
    studentId: '',
    emiScheduleId: '',
    amountPaid: 0,
    paymentMode: PaymentMode.CASH
  };
  selectedEMISchedule: EMIScheduleResponseDto | null = null;

  // Late fee related state
  showLateFeeModal = false;
  lateFees: LateFeeResponse[] = [];
  totalPayable: TotalPayableResponse | null = null;
  overdueStatus: OverdueCheckResponse | null = null;
  flatFeeAmount: number = 0;
  percentageFee: number = 0;
  showApplyFlatFee: boolean = false;
  showApplyPercentageFee: boolean = false;

  // Payment Mode options for template
  paymentModeOptions = PaymentMode;

  // EMI Plan options for template
  emiPlanOptions = EMIPlan;

  // EMI Status options for template
  emiStatusOptions = EMIStatus;

  ngOnInit() {
    this.loadFeeStructures();
    this.loadClasses();
    this.loadStudents();
    this.loadAcademicYears();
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

  loadStudents() {
    this.studentService.getStudents()
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to load students: ' + error.message);
          return [];
        })
      )
      .subscribe((data) => {
        this.students = data;
        this.cd.markForCheck();
      });
  }

  loadAcademicYears() {
    this.academicYearService.getAcademicYears()
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to load academic years: ' + error.message);
          return [];
        })
      )
      .subscribe((data) => {
        this.academicYears = data;
        this.cd.markForCheck();
      });
  }

  openEMIModal(feeStructure: FeeStructure) {
    this.selectedFeeStructure = feeStructure;
    console.log('Fee Structure selected:', feeStructure);
    
    // Get class ID from either direct property or nested class object
    const classId = feeStructure.class?.id || feeStructure.classId;
    console.log('Class ID from fee structure:', classId);
    
    this.emiFormData = {
      studentId: '',
      classId: classId,
      academicYearId: '',
      feeStructureId: feeStructure.id,
      emiPlan: EMIPlan.THREE_MONTHS,
      assignmentDate: new Date()
    };
    
    console.log('EMI Form Data initialized:', this.emiFormData);
    this.showEMIModal = true;
  }

  closeEMIModal() {
    this.showEMIModal = false;
    this.selectedFeeStructure = null;
    this.emiFormData = {
      studentId: '',
      classId: '',
      academicYearId: '',
      feeStructureId: '',
      emiPlan: EMIPlan.THREE_MONTHS,
      assignmentDate: new Date()
    };
  }

  generateEMI() {
    if (!this.emiFormData.studentId || !this.emiFormData.academicYearId || !this.emiFormData.classId) {
      this.toast.showError('Please select student, academic year, and ensure class is selected');
      return;
    }

    console.log('EMI Form Data being sent:', this.emiFormData);

    this.emiLoading = true;
    this.emiService.generateEMISchedule(this.emiFormData)
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to generate EMI: ' + error.message);
          this.emiLoading = false;
          return [];
        })
      )
      .subscribe((schedules) => {
        this.emiLoading = false;
        this.toast.showSuccess('EMI schedule generated successfully');
        this.closeEMIModal();
        this.cd.markForCheck();
      });
  }

  viewEMISchedules(feeStructure: FeeStructure) {
    this.selectedFeeStructure = feeStructure;
    this.emiSchedules = [];
    this.showEMISchedulesModal = true;
  }

  loadClassEMISchedules() {
    if (!this.selectedFeeStructure || !this.selectedAcademicYear) return;
    
    // Get class ID from either direct property or nested class object
    const classId = this.selectedFeeStructure.class?.id || this.selectedFeeStructure.classId;
    console.log('Loading EMI schedules for class ID:', classId, 'and academic year ID:', this.selectedAcademicYear);
    
    this.emiLoading = true;
    this.emiService.getClassEMISchedules(classId, this.selectedAcademicYear)
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to load EMI schedules: ' + error.message);
          this.emiLoading = false;
          return [];
        })
      )
      .subscribe((schedules) => {
        this.emiSchedules = schedules.filter(schedule => schedule.feeStructure.id === this.selectedFeeStructure?.id);
        this.emiLoading = false;
        this.cd.markForCheck();
      });
  }

  closeEMISchedulesModal() {
    this.showEMISchedulesModal = false;
    this.selectedFeeStructure = null;
    this.selectedAcademicYear = null;
    this.emiSchedules = [];
  }

  openPaymentModal(schedule: EMIScheduleResponseDto) {
    this.selectedEMISchedule = schedule;
    this.paymentFormData = {
      studentId: schedule.student.id,
      emiScheduleId: schedule.id,
      amountPaid: 0,
      paymentMode: PaymentMode.CASH
    };
    this.showPaymentModal = true;
  }

  closePaymentModal() {
    this.showPaymentModal = false;
    this.selectedEMISchedule = null;
    this.paymentFormData = {
      studentId: '',
      emiScheduleId: '',
      amountPaid: 0,
      paymentMode: PaymentMode.CASH
    };
  }

  makePayment() {
    if (!this.selectedEMISchedule || !this.isPaymentAmountValid()) return;
    
    this.emiLoading = true;
    this.paymentService.createPayment(this.paymentFormData)
      .pipe(
        catchError((error) => {
          this.toast.showError('Failed to process payment: ' + error.message);
          this.emiLoading = false;
          return of(null);
        })
      )
      .subscribe((payment) => {
        this.emiLoading = false;
        if (payment) {
          this.toast.showSuccess('Payment processed successfully');
          this.closePaymentModal();
          this.loadClassEMISchedules(); // Refresh schedules
        }
      });
  }

  isPaymentAmountValid(): boolean {
    if (!this.selectedEMISchedule) return false;
    
    const remainingBalance = +(this.selectedEMISchedule.installmentAmount || '0') - +(this.selectedEMISchedule.paidAmount || '0');
    return this.paymentFormData.amountPaid > 0 && this.paymentFormData.amountPaid <= remainingBalance;
  }

  getEMIPlanDisplay(plan: EMIPlan): string {
    return this.emiService.getEMIPlanDisplay(plan);
  }

  getEMIStatusDisplay(status: EMIStatus): string {
    return this.emiService.getEMIStatusDisplay(status);
  }

  getStatusColorClass(status: EMIStatus): string {
    return this.emiService.getStatusColorClass(status);
  }

  getStudentName(studentId: string): string {
    const student = this.students.find(s => s.id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : 'Unknown Student';
  }

  getAcademicYearName(academicYearId: string): string {
    const year = this.academicYears.find(ay => ay.id === academicYearId);
    return year ? year.name : 'Unknown Year';
  }

  getInstallmentCount(): number {
    switch (this.emiFormData.emiPlan) {
      case EMIPlan.THREE_MONTHS:
        return 3;
      case EMIPlan.SIX_MONTHS:
        return 6;
      case EMIPlan.NINE_MONTHS:
        return 9;
      default:
        return 3;
    }
  }

  formatCurrency(amount: number | null | undefined): string {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return '$0.00';
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString();
  }

  // Late Fee Methods
  openLateFeeModal(emiSchedule: EMIScheduleResponseDto): void {
    this.selectedEMISchedule = emiSchedule;
    this.lateFees = []; // Initialize to empty array
    this.totalPayable = null; // Initialize to null
    this.overdueStatus = null; // Initialize to null
    this.showLateFeeModal = true;
    
    // Load data asynchronously
    this.loadUnpaidLateFees();
    this.checkOverdueStatus();
    this.calculateTotalPayable();
  }

  closeLateFeeModal(): void {
    this.showLateFeeModal = false;
    this.selectedEMISchedule = null;
    this.lateFees = [];
    this.totalPayable = null;
    this.overdueStatus = null;
    this.flatFeeAmount = 0;
    this.percentageFee = 0;
    this.showApplyFlatFee = false;
    this.showApplyPercentageFee = false;
  }

  applyFlatLateFee(): void {
    if (!this.selectedEMISchedule || this.flatFeeAmount <= 0) {
      this.toast.showError('Please enter valid amount');
      return;
    }

    this.emiLoading = true;
    const data: ApplyFlatLateFeeDto = {
      amount: this.flatFeeAmount
    };

    this.emiService.applyFlatLateFee(this.selectedEMISchedule.id, data)
      .pipe(
        catchError((error) => {
          this.toast.showError(error.message || 'Failed to apply flat late fee');
          this.emiLoading = false;
          return of(null);
        })
      )
      .subscribe((result) => {
        this.emiLoading = false;
        if (result) {
          this.toast.showSuccess('Flat late fee applied successfully');
          this.flatFeeAmount = 0;
          this.showApplyFlatFee = false;
          this.loadUnpaidLateFees();
          this.calculateTotalPayable();
        }
      });
  }

  applyPercentageLateFee(): void {
    if (!this.selectedEMISchedule || this.percentageFee <= 0 || this.percentageFee > 100) {
      this.toast.showError('Please enter valid percentage (0-100)');
      return;
    }

    this.emiLoading = true;
    const data: ApplyPercentageLateFeeDto = {
      percentage: this.percentageFee
    };

    this.emiService.applyPercentageLateFee(this.selectedEMISchedule.id, data)
      .pipe(
        catchError((error) => {
          this.toast.showError(error.message || 'Failed to apply percentage late fee');
          this.emiLoading = false;
          return of(null);
        })
      )
      .subscribe((result) => {
        this.emiLoading = false;
        if (result) {
          this.toast.showSuccess('Percentage late fee applied successfully');
          this.percentageFee = 0;
          this.showApplyPercentageFee = false;
          this.loadUnpaidLateFees();
          this.calculateTotalPayable();
        }
      });
  }

  loadUnpaidLateFees(): void {
    if (!this.selectedEMISchedule) return;

    this.emiService.getUnpaidLateFees(this.selectedEMISchedule.id)
      .pipe(
        catchError((error) => {
          console.error('Failed to load unpaid late fees:', error);
          this.lateFees = []; // Initialize to empty array on error
          this.cd.markForCheck();
          return of([]);
        })
      )
      .subscribe((result) => {
        this.lateFees = result || [];
        this.cd.markForCheck();
      });
  }

  markLateFeeAsPaid(lateFeeId: string): void {
    if (!lateFeeId) {
      this.toast.showError('Invalid late fee ID');
      return;
    }

    this.emiLoading = true;
    this.emiService.markLateFeeAsPaid(lateFeeId)
      .pipe(
        catchError((error) => {
          this.toast.showError(error.message || 'Failed to mark late fee as paid');
          this.emiLoading = false;
          return of(null);
        })
      )
      .subscribe((result) => {
        this.emiLoading = false;
        if (result) {
          this.toast.showSuccess('Late fee marked as paid successfully');
          this.loadUnpaidLateFees();
          this.calculateTotalPayable();
        }
      });
  }

  calculateTotalPayable(): void {
    if (!this.selectedEMISchedule) return;

    this.emiService.calculateTotalPayable(this.selectedEMISchedule.id)
      .pipe(
        catchError((error) => {
          console.error('Failed to calculate total payable:', error);
          // Set fallback values to prevent NaN display
          const originalAmount = parseFloat(this.selectedEMISchedule?.installmentAmount || '0');
          this.totalPayable = {
            emiScheduleId: this.selectedEMISchedule?.id || '',
            originalAmount: originalAmount,
            baseAmount: originalAmount,
            lateFees: 0,
            lateFeeAmount: 0,
            totalPayable: originalAmount,
            totalAmount: originalAmount
          };
          this.cd.markForCheck();
          return of(null);
        })
      )
      .subscribe((result: any) => {
        if (result) {
          // Handle the actual API response structure
          this.totalPayable = {
            emiScheduleId: result.emiScheduleId || this.selectedEMISchedule?.id || '',
            originalAmount: result.baseAmount || result.originalAmount || 0,
            baseAmount: result.baseAmount || 0,
            lateFees: result.lateFeeAmount || result.lateFees || 0,
            lateFeeAmount: result.lateFeeAmount || 0,
            totalPayable: result.totalAmount || result.totalPayable || 0,
            totalAmount: result.totalAmount || 0
          };
        } else {
          // Fallback calculation if API fails
          const originalAmount = parseFloat(this.selectedEMISchedule?.installmentAmount || '0');
          const lateFeesTotal = this.calculateTotalLateFees();
          this.totalPayable = {
            emiScheduleId: this.selectedEMISchedule?.id || '',
            originalAmount: originalAmount,
            baseAmount: originalAmount,
            lateFees: lateFeesTotal,
            lateFeeAmount: lateFeesTotal,
            totalPayable: originalAmount + lateFeesTotal,
            totalAmount: originalAmount + lateFeesTotal
          };
        }
        this.cd.markForCheck();
      });
  }

  checkOverdueStatus(): void {
    if (!this.selectedEMISchedule) return;

    this.emiService.checkOverdueEMI(this.selectedEMISchedule.id)
      .pipe(
        catchError((error) => {
          console.error('Failed to check overdue status:', error);
          this.overdueStatus = null;
          this.cd.markForCheck();
          return of(null);
        })
      )
      .subscribe((result) => {
        this.overdueStatus = result;
        this.cd.markForCheck();
      });
  }

  toggleApplyFlatFee(): void {
    this.showApplyFlatFee = !this.showApplyFlatFee;
    this.showApplyPercentageFee = false;
  }

  toggleApplyPercentageFee(): void {
    this.showApplyPercentageFee = !this.showApplyPercentageFee;
    this.showApplyFlatFee = false;
  }

  getLateFeeTypeDisplay(type: string): string {
    return this.emiService.getLateFeeTypeDisplay(type);
  }

  getPaymentStatusDisplay(isPaid: boolean): string {
    return this.emiService.getPaymentStatusDisplay(isPaid);
  }

  getStatusColorClassForLateFee(isPaid: boolean): string {
    return this.emiService.getLateFeeStatusColorClass(isPaid);
  }

  calculateTotalLateFees(): number {
    return this.emiService.calculateTotalLateFees(this.lateFees);
  }
}
