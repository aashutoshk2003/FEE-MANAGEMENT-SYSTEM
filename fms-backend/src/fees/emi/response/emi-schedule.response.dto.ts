import { EMISchedule } from '../emi-schedule.entity';
import { EMIStatus } from '../emi-schedule.entity';

export class StudentDto {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
}

export class ClassDto {
  id: string;
  name: string;
}

export class AcademicYearDto {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
}

export class FeeStructureDto {
  id: string;
  name: string;
  totalFee: number;
}

export class EMIScheduleResponseDto {
  id: string;
  student: StudentDto;
  class: ClassDto;
  academicYear: AcademicYearDto;
  feeStructure: FeeStructureDto;
  installmentNumber: number;
  installmentAmount: string;
  dueDate: string;
  paidAmount: string;
  status: EMIStatus;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(emiSchedule: EMISchedule): EMIScheduleResponseDto {
    const dto = new EMIScheduleResponseDto();
    dto.id = emiSchedule.id;
    dto.student = {
      id: emiSchedule.student.id,
      studentId: emiSchedule.student.studentId,
      firstName: emiSchedule.student.firstName,
      lastName: emiSchedule.student.lastName,
    };
    dto.class = {
      id: emiSchedule.class.id,
      name: emiSchedule.class.name,
    };
    dto.academicYear = {
      id: emiSchedule.academicYear.id,
      name: emiSchedule.academicYear.name,
      startDate: emiSchedule.academicYear.startDate,
      endDate: emiSchedule.academicYear.endDate,
    };
    dto.feeStructure = {
      id: emiSchedule.feeStructure.id,
      name: emiSchedule.feeStructure.name,
      totalFee: emiSchedule.feeStructure.totalFee,
    };
    dto.installmentNumber = emiSchedule.installmentNumber;
    dto.installmentAmount = Number(emiSchedule.installmentAmount).toFixed(2);
    dto.dueDate = new Date(emiSchedule.dueDate).toISOString().split('T')[0];
    dto.paidAmount = Number(emiSchedule.paidAmount).toFixed(2);
    dto.status = emiSchedule.status;
    dto.createdAt = emiSchedule.createdAt;
    dto.updatedAt = emiSchedule.updatedAt;
    return dto;
  }
}

export class EMIScheduleListResponseDto {
  success: boolean;
  message: string;
  data: EMIScheduleResponseDto[];

  static fromEntities(schedules: EMISchedule[]): EMIScheduleListResponseDto {
    return {
      success: true,
      message: `EMI schedule generated successfully with ${schedules.length} installments`,
      data: schedules.map(schedule => EMIScheduleResponseDto.fromEntity(schedule)),
    };
  }
}
