export interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  classId?: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStudentRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface UpdateStudentRequest {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: Date;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  status?: 'ACTIVE' | 'INACTIVE' ;
}

export interface StudentResponse {
  success: boolean;
  message: string;
  count?: number;
  data: Student | Student[];
}

export interface StudentError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}
