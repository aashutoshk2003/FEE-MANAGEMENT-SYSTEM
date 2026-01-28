export interface AcademicYear {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAcademicYearRequest {
  name: string;
  startDate: Date;
  endDate: Date;
}

export interface UpdateAcademicYearRequest {
  name?: string;
  startDate?: Date;
  endDate?: Date;
  isActive?: boolean;
}

export interface AcademicYearResponse {
  success: boolean;
  message: string;
  count?: number;
  data: AcademicYear | AcademicYear[];
}

export interface AcademicYearError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}
