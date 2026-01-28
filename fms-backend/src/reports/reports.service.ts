import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Student } from '../students/student.entity';
import { FeeStructure } from '../fees/fee-structure/fee-structure.entity';
import { EMISchedule } from '../fees/emi/emi-schedule.entity';
import { Payment } from '../fees/payments/payment.entity';
import { LateFee } from '../fees/late-fees/late-fee.entity';
import { Class } from '../academics/classes/class.entity';
import { AcademicYear } from '../academics/academic-year/academic-year.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(FeeStructure)
    private feeStructureRepository: Repository<FeeStructure>,
    @InjectRepository(EMISchedule)
    private emiScheduleRepository: Repository<EMISchedule>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(LateFee)
    private lateFeeRepository: Repository<LateFee>,
    @InjectRepository(Class)
    private classRepository: Repository<Class>,
    @InjectRepository(AcademicYear)
    private academicYearRepository: Repository<AcademicYear>,
    private dataSource: DataSource,
  ) {}

  async getStudentWiseFeeStatus(fromDate?: Date, toDate?: Date): Promise<any> {
    const query = this.dataSource
      .createQueryBuilder()
      .select([
        's.studentId as "studentId"',
        's.firstName || \' \' || s.lastName as "studentName"',
        'COALESCE(fs.totalFee, 0) as "totalFeeAmount"',
        'COALESCE(SUM(p.amountPaid), 0) as "totalAmountPaid"',
        '(COALESCE(fs.totalFee, 0) - COALESCE(SUM(p.amountPaid), 0)) as "pendingAmount"',
        'COUNT(CASE WHEN es.status = \'PAID\' THEN 1 END) as "paidEmiCount"',
        'COUNT(CASE WHEN es.status = \'PENDING\' THEN 1 END) as "pendingEmiCount"',
        'COUNT(CASE WHEN es.status = \'PARTIAL\' THEN 1 END) as "partialEmiCount"',
      ])
      .from(Student, 's')
      .leftJoin(FeeStructure, 'fs', 'fs.classId = s.classId')
      .leftJoin(EMISchedule, 'es', 'es.studentId = s.id')
      .leftJoin(Payment, 'p', 'p.studentId = s.id')
      .where('s.status = :status', { status: 'ACTIVE' });

    if (fromDate) {
      query.andWhere('p.paymentDate >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('p.paymentDate <= :toDate', { toDate });
    }

    return query
      .groupBy('s.id, s.studentId, s.firstName, s.lastName, fs.totalFee')
      .orderBy('s.studentId')
      .getRawMany();
  }

  async getClassWiseFeeCollection(fromDate?: Date, toDate?: Date): Promise<any> {
    const query = this.dataSource
      .createQueryBuilder()
      .select([
        'c.name as "className"',
        'ay.name as "academicYear"',
        'COUNT(s.id) as "totalStudents"',
        'SUM(COALESCE(fs.totalFee, 0)) as "totalExpectedFee"',
        'COALESCE(SUM(p.amountPaid), 0) as "totalCollectedAmount"',
        '(SUM(COALESCE(fs.totalFee, 0)) - COALESCE(SUM(p.amountPaid), 0)) as "pendingAmount"',
      ])
      .from(Class, 'c')
      .leftJoin(AcademicYear, 'ay', 'ay.id = c.academicYearId')
      .leftJoin(Student, 's', 's.classId = c.id AND s.status = :status', { status: 'ACTIVE' })
      .leftJoin(FeeStructure, 'fs', 'fs.classId = c.id')
      .leftJoin(Payment, 'p', 'p.studentId = s.id');

    if (fromDate) {
      query.andWhere('p.paymentDate >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('p.paymentDate <= :toDate', { toDate });
    }

    return query
      .groupBy('c.id, c.name, ay.id, ay.name')
      .orderBy('c.name')
      .getRawMany();
  }

  async getAcademicYearSummary(fromDate?: Date, toDate?: Date): Promise<any> {
    const query = this.dataSource
      .createQueryBuilder()
      .select([
        'ay.name as "academicYear"',
        'COUNT(DISTINCT s.id) as "totalStudents"',
        'SUM(COALESCE(fs.totalFee, 0)) as "totalFeeExpected"',
        'COALESCE(SUM(p.amountPaid), 0) as "totalFeeCollected"',
        '(SUM(COALESCE(fs.totalFee, 0)) - COALESCE(SUM(p.amountPaid), 0)) as "totalPending"',
      ])
      .from(AcademicYear, 'ay')
      .leftJoin(Class, 'c', 'c.academicYearId = ay.id')
      .leftJoin(Student, 's', 's.classId = c.id AND s.status = :status', { status: 'ACTIVE' })
      .leftJoin(FeeStructure, 'fs', 'fs.classId = c.id')
      .leftJoin(Payment, 'p', 'p.studentId = s.id');

    if (fromDate) {
      query.andWhere('p.paymentDate >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('p.paymentDate <= :toDate', { toDate });
    }

    return query
      .groupBy('ay.id, ay.name')
      .orderBy('ay.name')
      .getRawMany();
  }

  async getPaidVsPendingReport(fromDate?: Date, toDate?: Date): Promise<any> {
    const query = this.dataSource
      .createQueryBuilder()
      .select([
        'SUM(COALESCE(fs.totalFee, 0)) as "totalExpectedAmount"',
        'COALESCE(SUM(p.amountPaid), 0) as "totalPaidAmount"',
        '(SUM(COALESCE(fs.totalFee, 0)) - COALESCE(SUM(p.amountPaid), 0)) as "totalPendingAmount"',
      ])
      .from(Student, 's')
      .leftJoin(FeeStructure, 'fs', 'fs.classId = s.classId')
      .leftJoin(Payment, 'p', 'p.studentId = s.id')
      .where('s.status = :status', { status: 'ACTIVE' });

    if (fromDate) {
      query.andWhere('p.paymentDate >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('p.paymentDate <= :toDate', { toDate });
    }

    const result = await query.getRawOne();
    
    if (!result || result.totalExpectedAmount === 0) {
      return {
        totalPaidAmount: 0,
        totalPendingAmount: 0,
        paidPercentage: 0,
        pendingPercentage: 0,
      };
    }

    return {
      totalPaidAmount: parseFloat(result.totalPaidAmount) || 0,
      totalPendingAmount: parseFloat(result.totalPendingAmount) || 0,
      paidPercentage: ((parseFloat(result.totalPaidAmount) || 0) / parseFloat(result.totalExpectedAmount)) * 100,
      pendingPercentage: ((parseFloat(result.totalPendingAmount) || 0) / parseFloat(result.totalExpectedAmount)) * 100,
    };
  }

  async getLateFeeCollectionReport(fromDate?: Date, toDate?: Date): Promise<any> {
    const query = this.lateFeeRepository
      .createQueryBuilder('lf')
      .select([
        'SUM(lf.calculatedLateFee) as "totalLateFeeImposed"',
        'SUM(CASE WHEN lf.isPaid = true THEN lf.calculatedLateFee ELSE 0 END) as "totalLateFeeCollected"',
        'SUM(CASE WHEN lf.isPaid = false THEN lf.calculatedLateFee ELSE 0 END) as "lateFeePending"',
      ]);

    if (fromDate) {
      query.andWhere('lf.appliedDate >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('lf.appliedDate <= :toDate', { toDate });
    }

    const result = await query.getRawOne();
    
    return {
      totalLateFeeImposed: parseFloat(result.totalLateFeeImposed) || 0,
      totalLateFeeCollected: parseFloat(result.totalLateFeeCollected) || 0,
      lateFeePending: parseFloat(result.lateFeePending) || 0,
    };
  }

  async getEMIOutstandingReport(fromDate?: Date, toDate?: Date): Promise<any> {
    const query = this.dataSource
      .createQueryBuilder()
      .select([
        's.studentId as "studentId"',
        's.firstName || \' \' || s.lastName as "studentName"',
        'SUM(CASE WHEN es.status != \'PAID\' THEN (es.installmentAmount - es.paidAmount) ELSE 0 END) as "outstandingAmount"',
        'COUNT(CASE WHEN es.status != \'PAID\' THEN 1 END) as "pendingInstallments"',
      ])
      .from(Student, 's')
      .leftJoin(EMISchedule, 'es', 'es.studentId = s.id')
      .where('s.status = :status', { status: 'ACTIVE' })
      .andWhere('es.status != :paidStatus', { paidStatus: 'PAID' });

    if (fromDate) {
      query.andWhere('es.dueDate >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('es.dueDate <= :toDate', { toDate });
    }

    return query
      .groupBy('s.id, s.studentId, s.firstName, s.lastName')
      .having('COUNT(CASE WHEN es.status != \'PAID\' THEN 1 END) > 0')
      .orderBy('s.studentId')
      .getRawMany();
  }
}
