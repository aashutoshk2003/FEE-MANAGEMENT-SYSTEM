export interface StudentClassMapping {
  id: string;
  studentId: string;
  classId: string;
  academicYearId: string;
  isActive: boolean;
  assignedAt: Date;
  unassignedAt: Date | null;
  student?: {
    id: string;
    studentId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER';
    guardianName: string;
    guardianPhone: string;
    guardianEmail: string;
    status: 'ACTIVE' | 'INACTIVE';
    createdAt: Date;
    updatedAt: Date;
  };
  class?: {
    id: string;
    name: string;
    capacity: number;
    currentStrength: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  academicYear?: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
}

export interface CreateStudentClassMappingRequest {
  studentId: string;
  classId: string;
  academicYearId: string;
}

export interface StudentClassMappingResponse {
  success: boolean;
  message: string;
  count?: number;
  data: StudentClassMapping | StudentClassMapping[];
}

export interface StudentClassMappingError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}

export interface ClassStrength {
  classId: string;
  strength: number;
  activeStudents: number;
  inactiveStudents: number;
}
