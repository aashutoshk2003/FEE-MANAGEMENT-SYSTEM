import { FeeStructure } from '../../fees/fee-structure/fee-structure.entity';

export class FeeStructureValidator {
  static validateFeeStructure(feeStructure: FeeStructure | null): FeeStructure {
    if (!feeStructure) {
      throw new Error('Fee structure not found');
    }
    
    if (!feeStructure.isActive) {
      throw new Error('Fee structure is not active');
    }
    
    return feeStructure;
  }

  static validateRequiredFields(
    studentId: string,
    classId: string,
    academicYearId: string,
    feeStructureId: string
  ): void {
    if (!studentId || !classId || !academicYearId || !feeStructureId) {
      throw new Error('Missing required fields');
    }
  }
}
