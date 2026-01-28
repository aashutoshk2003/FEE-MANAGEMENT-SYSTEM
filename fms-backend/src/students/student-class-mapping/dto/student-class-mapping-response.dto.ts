export class StudentClassMappingResponseDto {
  id: string;
  studentId: string;
  isActive: boolean;
  assignedAt: Date;
  unassignedAt: Date;
  
  // Relations without duplication
  student: {
    id: string;
    studentId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    gender: string;
    guardianName: string;
    guardianPhone: string;
    guardianEmail: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  };
  
  class: {
    id: string;
    name: string;
    capacity: number;
    currentStrength: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  
  academicYear: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
}