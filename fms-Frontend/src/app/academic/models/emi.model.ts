export enum EMIPlan {
  THREE_MONTHS = 'THREE_MONTHS',
  SIX_MONTHS = 'SIX_MONTHS',
  NINE_MONTHS = 'NINE_MONTHS'
}

export enum EMIStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID'
}

export enum LateFeeType {
  FLAT = 'FLAT',
  PERCENTAGE = 'PERCENTAGE'
}

export interface EMISchedule {
  id: string;
  student: {
    id: string;
    studentId: string;
    firstName: string;
    lastName: string;
  };
  studentId: string;
  class: {
    id: string;
    name: string;
  };
  classId: string;
  academicYear: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
  };
  academicYearId: string;
  feeStructure: {
    id: string;
    name: string;
    totalFee: number;
  };
  feeStructureId: string;
  installmentNumber: number;
  installmentAmount: number;
  dueDate: Date;
  paidAmount: number;
  status: EMIStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface GenerateEMIDto {
  studentId: string;
  classId: string;
  academicYearId: string;
  feeStructureId: string;
  emiPlan: EMIPlan;
  assignmentDate: Date;
}


export interface EMIScheduleResponseDto {
  id: string;
  student: {
    id: string;
    studentId: string;
    firstName: string;
    lastName: string;
  };
  class: {
    id: string;
    name: string;
  };
  academicYear: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
  };
  feeStructure: {
    id: string;
    name: string;
    totalFee: number;
  };
  installmentNumber: number;
  installmentAmount: string;
  dueDate: string;
  paidAmount: string;
  status: EMIStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EMISummary {
  totalAmount: number;
  totalPaid: number;
  totalPending: number;
  totalInstallments: number;
  paidInstallments: number;
  pendingInstallments: number;
  nextDueDate?: string;
  nextDueAmount?: number;
}

export interface EMIResponse {
  success: boolean;
  message: string;
  count?: number;
  data: EMIScheduleResponseDto | EMIScheduleResponseDto[] | EMISummary | LateFeeResponse | LateFeeResponse[] | TotalPayableResponse | OverdueCheckResponse;
}

export interface EMIError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}

// Late Fee Interfaces
export interface LateFee {
  id: string;
  emiScheduleId: string;
  lateFeeType: LateFeeType;
  lateFeeValue: number;
  calculatedLateFee: number;
  appliedDate: string;
  isPaid: boolean;
  createdAt: string;
}

export interface ApplyFlatLateFeeDto {
  amount: number;
}

export interface ApplyPercentageLateFeeDto {
  percentage: number;
}

export interface LateFeeResponse {
  id: string;
  emiScheduleId: string;
  lateFeeType: LateFeeType;
  lateFeeValue: number;
  calculatedLateFee: number;
  appliedDate: string;
  isPaid: boolean;
  createdAt: string;
}

export interface TotalPayableResponse {
  emiScheduleId: string;
  originalAmount: number;
  baseAmount: number;
  lateFees: number;
  lateFeeAmount: number;
  totalPayable: number;
  totalAmount: number;
}

export interface OverdueCheckResponse {
  emiScheduleId: string;
  isOverdue: boolean;
  daysOverdue: number;
}
