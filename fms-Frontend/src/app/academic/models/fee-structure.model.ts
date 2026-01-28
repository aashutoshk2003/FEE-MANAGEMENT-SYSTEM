export interface FeeStructure {
  id: string;
  name: string;
  classId: string;
  class?: {
    id: string;
    name: string;
    capacity: number;
    currentStrength: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  tuitionFee: number;
  labFee: number;
  transportFee: number;
  miscFee: number;
  totalFee: number;
  isActive: boolean;
  isLocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFeeStructureDto {
  name: string;
  classId: string;
  tuitionFee: number;
  labFee: number;
  transportFee: number;
  miscFee: number;
  totalFee?: number;
}

export interface UpdateFeeStructureDto {
  name?: string;
  classId?: string;
  tuitionFee?: number;
  labFee?: number;
  transportFee?: number;
  miscFee?: number;
  totalFee?: number;
}

export interface ToggleActiveDto {
  isActive?: boolean;
}

export interface ToggleLockDto {
  isLocked?: boolean;
}

export interface FeeStructureResponse {
  success: boolean;
  message: string;
  count?: number;
  data: FeeStructure | FeeStructure[];
}

export interface FeeStructureError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}
