export interface AcademicYear {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Class {
  id: string;
  name: string;
  academicYearId: string;
  academicYear?: AcademicYear;
  capacity: number;
  currentStrength: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClassRequest {
  name: string;
  academicYearId: string;
  capacity: number;
}

export interface UpdateClassRequest {
  name?: string;
  academicYearId?: string;
  capacity?: number;
  currentStrength?: number;
  isActive?: boolean;
}

export interface ClassResponse {
  success: boolean;
  message: string;
  count?: number;
  data: Class | Class[];
}

export interface ClassError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}
