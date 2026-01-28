import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EMISchedule, EMIStatus } from './emi-schedule.entity';
import { EMIPlan, EMIPlanMonths } from './enums/emi-plan.enum';
import { Student } from '../../students/student.entity';
import { Class } from '../../academics/classes/class.entity';
import { AcademicYear } from '../../academics/academic-year/academic-year.entity';
import { FeeStructure } from '../fee-structure/fee-structure.entity';
import { EMIScheduleListResponseDto } from './response/emi-schedule.response.dto';

@Injectable()
export class EMIService {
  private readonly logger = new Logger(EMIService.name);

  constructor(
    @InjectRepository(EMISchedule)
    private readonly emiScheduleRepository: Repository<EMISchedule>,
  ) {}

  async generateEMISchedule(
    student: Student,
    classEntity: Class,
    academicYear: AcademicYear,
    feeStructure: FeeStructure,
    emiPlan: EMIPlan,
    assignmentDate: Date,
  ): Promise<EMIScheduleListResponseDto> {
    
    // Validate input
    if (!student?.id || !classEntity?.id || !academicYear?.id || !feeStructure?.id) {
      throw new Error('Missing required parameters for EMI generation');
    }

    // Check if EMI schedule already exists for this student, academic year, and fee structure
    const existingSchedules = await this.emiScheduleRepository.find({
      where: {
        studentId: student.id,
        academicYearId: academicYear.id,
        feeStructureId: feeStructure.id,
      },
    });
    
    if (existingSchedules.length > 0) {
      throw new Error('EMI schedule already exists for this student in the specified academic year');
    }

    // Get the number of months for the selected plan
    const installmentCount = EMIPlanMonths[emiPlan];
    const totalFee = Number(feeStructure.totalFee);
    
    if (isNaN(totalFee) || totalFee <= 0) {
      throw new Error('Total fee must be a number greater than 0');
    }
    
    const baseInstallmentAmount = Math.floor((totalFee * 100) / installmentCount) / 100;
    const remainder = Math.round((totalFee - (baseInstallmentAmount * installmentCount)) * 100) / 100;
    
    const schedules: EMISchedule[] = [];
    const currentDate = new Date(assignmentDate);
    
    for (let i = 1; i <= installmentCount; i++) {
      let installmentAmount = baseInstallmentAmount;
      
      // Add remainder to the last installment
      if (i === installmentCount && remainder > 0) {
        installmentAmount = Math.round((installmentAmount + remainder) * 100) / 100;
      }
      
      const dueDate = new Date(currentDate);
      dueDate.setMonth(dueDate.getMonth() + (i - 1));
      
      const lastDayOfMonth = new Date(dueDate.getFullYear(), dueDate.getMonth() + 1, 0);
      dueDate.setDate(Math.min(dueDate.getDate(), lastDayOfMonth.getDate()));
      
      const schedule = this.emiScheduleRepository.create({
        student,
        studentId: student.id,
        class: classEntity,
        classId: classEntity.id,
        academicYear,
        academicYearId: academicYear.id,
        feeStructure,
        feeStructureId: feeStructure.id,
        installmentNumber: i,
        installmentAmount,
        dueDate,
        paidAmount: 0,
        status: EMIStatus.PENDING,
      });
      
      schedules.push(schedule);
    }
    
    try {
      const savedSchedules = await this.emiScheduleRepository.save(schedules);
      
      const schedulesWithRelations = await this.emiScheduleRepository.find({
        where: {
          studentId: student.id,
          academicYearId: academicYear.id,
          feeStructureId: feeStructure.id,
        },
        relations: ['student', 'class', 'academicYear', 'feeStructure'],
        order: { installmentNumber: 'ASC' },
      });

      return EMIScheduleListResponseDto.fromEntities(schedulesWithRelations);
    } catch (error) {
      this.logger.error('Failed to save EMI schedules', error.stack);
      throw new Error(`Failed to generate EMI schedule: ${error.message}`);
    }
  }

  async findByStudent(
    studentId: string,
    academicYearId?: string,
  ): Promise<EMISchedule[]> {
    const whereCondition: Record<string, string> = { studentId };
    if (academicYearId) {
      whereCondition.academicYearId = academicYearId;
    }
    
    return await this.emiScheduleRepository.find({
      where: whereCondition,
      relations: ['student', 'class', 'academicYear', 'feeStructure'],
      order: { installmentNumber: 'ASC' },
    });
  }

  async findByClassAndAcademicYear(
    classId: string,
    academicYearId: string,
  ): Promise<EMISchedule[]> {
    return await this.emiScheduleRepository.find({
      where: { classId, academicYearId },
      relations: ['student', 'class', 'academicYear', 'feeStructure'],
      order: { student: { id: 'ASC' }, installmentNumber: 'ASC' },
    });
  }

  async updatePaymentStatus(
    scheduleId: string,
    paidAmount: number,
  ): Promise<EMISchedule> {
    if (paidAmount < 0) {
      throw new Error('Paid amount cannot be negative');
    }
    
    const schedule = await this.emiScheduleRepository.findOne({
      where: { id: scheduleId },
      relations: ['student', 'class', 'academicYear', 'feeStructure'],
    });
    
    if (!schedule) {
      throw new Error('EMI schedule not found');
    }
    
    if (paidAmount > schedule.installmentAmount) {
      throw new Error('Paid amount cannot exceed installment amount');
    }
    
    schedule.paidAmount = paidAmount;
    
    if (paidAmount === 0) {
      schedule.status = EMIStatus.PENDING;
    } else if (paidAmount < schedule.installmentAmount) {
      schedule.status = EMIStatus.PARTIAL;
    } else {
      schedule.status = EMIStatus.PAID;
    }
    
    return await this.emiScheduleRepository.save(schedule);
  }

  async deleteByStudentAndFeeStructure(
    studentId: string,
    academicYearId: string,
    feeStructureId: string,
  ): Promise<void> {
    await this.emiScheduleRepository.delete({
      studentId,
      academicYearId,
      feeStructureId,
    });
  }

  async deleteByFeeStructure(feeStructureId: string): Promise<void> {
    await this.emiScheduleRepository.delete({ feeStructureId });
  }

  async getScheduleSummary(
    studentId: string,
    academicYearId: string,
  ): Promise<{
    totalInstallments: number;
    paidInstallments: number;
    pendingInstallments: number;
    partialInstallments: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
  }> {
    const schedules = await this.findByStudent(studentId, academicYearId);
    
    const summary = {
      totalInstallments: schedules.length,
      paidInstallments: 0,
      pendingInstallments: 0,
      partialInstallments: 0,
      totalAmount: 0,
      paidAmount: 0,
      pendingAmount: 0,
    };
    
    schedules.forEach((schedule) => {
      summary.totalAmount += schedule.installmentAmount;
      summary.paidAmount += schedule.paidAmount;
      
      switch (schedule.status) {
        case EMIStatus.PAID:
          summary.paidInstallments++;
          break;
        case EMIStatus.PENDING:
          summary.pendingInstallments++;
          break;
        case EMIStatus.PARTIAL:
          summary.partialInstallments++;
          break;
      }
    });
    
    summary.pendingAmount = summary.totalAmount - summary.paidAmount;
    
    return summary;
  }
}
