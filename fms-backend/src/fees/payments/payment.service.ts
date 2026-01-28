import { Injectable, BadRequestException, Inject, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, SelectQueryBuilder } from 'typeorm';
import { Payment } from './payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { PaymentQueryDto } from './dto/payment-query.dto';
import { PaymentListResponseDto } from './dto/payment-list-response.dto';
import { PaymentDto } from './dto/payment.dto';
import { PaymentStatsDto } from './dto/payment-stats.dto';
import { Student } from '../../students/student.entity';
import { EMISchedule, EMIStatus } from '../emi/emi-schedule.entity';
import { ReceiptService } from '../receipts/receipt.service';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(EMISchedule)
    private emiScheduleRepository: Repository<EMISchedule>,
    private dataSource: DataSource,
    private receiptService: ReceiptService,
  ) {}

  async createPayment(createPaymentDto: CreatePaymentDto): Promise<PaymentResponseDto> {
    const { studentId, emiScheduleId, amountPaid, paymentMode } = createPaymentDto;

    if (amountPaid <= 0) {
      throw new BadRequestException('Amount paid must be greater than 0');
    }

    const student = await this.studentRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new BadRequestException('Student not found');
    }

    return await this.dataSource.transaction(async (manager) => {
      if (emiScheduleId) {
        // Use transaction's entity manager with row-level lock
        const emiSchedule = await manager.findOne(EMISchedule, {
          where: { id: emiScheduleId, studentId },
          lock: { mode: 'pessimistic_write' }
        });
        
        if (!emiSchedule) {
          throw new BadRequestException('EMI schedule not found');
        }

        const currentPaidAmount = parseFloat(emiSchedule.paidAmount.toString());
        const installmentAmount = parseFloat(emiSchedule.installmentAmount.toString());
        const totalPaidAfter = currentPaidAmount + amountPaid;
        const remainingAmount = installmentAmount - currentPaidAmount;

        if (totalPaidAfter > installmentAmount) {
          throw new BadRequestException(
            `Payment of ${amountPaid} exceeds remaining amount ${remainingAmount.toFixed(2)}`
          );
        }

        // Create and save payment first
        const payment = manager.create(Payment, {
          student,
          emiSchedule,
          amountPaid,
          paymentMode,
        });

        const savedPayment = await manager.save(payment);

        // Update EMI schedule with proper decimal handling
        emiSchedule.paidAmount = parseFloat(totalPaidAfter.toFixed(2));
        
        if (Math.abs(totalPaidAfter - installmentAmount) < 0.01) {
          emiSchedule.status = EMIStatus.PAID;
          emiSchedule.paidAmount = installmentAmount;
        } else if (totalPaidAfter > 0) {
          emiSchedule.status = EMIStatus.PARTIAL;
        }

        await manager.save(EMISchedule, emiSchedule);
        
        const result = {
          payment: savedPayment,
          emiSchedule: emiSchedule
        };

        // Generate receipt asynchronously (outside of transaction)
        this.receiptService.generateReceipt(savedPayment.id).catch((error: Error) => {
          this.logger.error('Failed to generate receipt:', error);
        });

        return result;
      } else {
        // Full payment (no specific EMI schedule)
        const payment = manager.create(Payment, {
          student,
          amountPaid,
          paymentMode,
        });

        const savedPayment = await manager.save(payment);

        // Mark all pending EMIs as PAID in a single query
        await manager.update(
          EMISchedule,
          {
            studentId,
            status: EMIStatus.PENDING,
          },
          {
            status: EMIStatus.PAID,
            paidAmount: () => '"installmentAmount"', // Use raw SQL to set paidAmount = installmentAmount
          }
        );

        const result = {
          payment: savedPayment,
          emiSchedule: undefined
        };

        // Generate receipt asynchronously (outside of transaction)
        this.receiptService.generateReceipt(savedPayment.id).catch((error: Error) => {
          this.logger.error('Failed to generate receipt:', error);
        });

        return result;
      }
    });
  }

  private buildQuery(queryDto: PaymentQueryDto): SelectQueryBuilder<Payment> {
    const query = this.paymentRepository.createQueryBuilder('payment')
      .leftJoinAndSelect('payment.student', 'student')
      .leftJoinAndSelect('payment.emiSchedule', 'emiSchedule');

    // Apply filters
    if (queryDto.studentId) {
      query.andWhere('payment.studentId = :studentId', { studentId: queryDto.studentId });
    }

    if (queryDto.emiScheduleId) {
      query.andWhere('payment.emiScheduleId = :emiScheduleId', { emiScheduleId: queryDto.emiScheduleId });
    }

    if (queryDto.paymentMode) {
      query.andWhere('payment.paymentMode = :paymentMode', { paymentMode: queryDto.paymentMode });
    }

    if (queryDto.startDate) {
      query.andWhere('DATE(payment.paymentDate) >= :startDate', { startDate: queryDto.startDate });
    }

    if (queryDto.endDate) {
      query.andWhere('DATE(payment.paymentDate) <= :endDate', { endDate: queryDto.endDate });
    }

    if (queryDto.minAmount) {
      query.andWhere('payment.amountPaid >= :minAmount', { minAmount: queryDto.minAmount });
    }

    if (queryDto.maxAmount) {
      query.andWhere('payment.amountPaid <= :maxAmount', { maxAmount: queryDto.maxAmount });
    }

    // Apply sorting
    const validSortFields = ['paymentDate', 'createdAt', 'amountPaid', 'studentId'];
    const sortField = validSortFields.includes(queryDto.sortBy || '') ? queryDto.sortBy : 'paymentDate';
    const sortOrder = queryDto.sortOrder === 'ASC' ? 'ASC' : 'DESC';
    
    query.orderBy(`payment.${sortField}`, sortOrder);

    return query;
  }

  private mapPaymentToDto(payment: Payment): PaymentDto {
    return {
      id: payment.id,
      studentId: payment.student.id,
      emiScheduleId: payment.emiSchedule?.id,
      amountPaid: payment.amountPaid,
      paymentMode: payment.paymentMode,
      paymentDate: payment.paymentDate,
      createdAt: payment.createdAt,
    };
  }

  async getPayments(queryDto: PaymentQueryDto): Promise<PaymentListResponseDto> {
    const { page = 1, limit = 10 } = queryDto;
    const skip = (page - 1) * limit;

    const query = this.buildQuery(queryDto);
    
    const [payments, total] = await query
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    const paymentDtos = payments.map(payment => this.mapPaymentToDto(payment));
    const totalPages = Math.ceil(total / limit);

    return {
      payments: paymentDtos,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  async getPaymentById(id: string): Promise<PaymentDto> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['student', 'emiSchedule'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return this.mapPaymentToDto(payment);
  }

  async getPaymentsByStudent(studentId: string, queryDto: PaymentQueryDto): Promise<PaymentListResponseDto> {
    // Verify student exists
    const student = await this.studentRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const studentQueryDto = { ...queryDto, studentId };
    return this.getPayments(studentQueryDto);
  }

  async getPaymentsByEMI(emiScheduleId: string): Promise<PaymentDto[]> {
    // Verify EMI schedule exists
    const emiSchedule = await this.emiScheduleRepository.findOne({ where: { id: emiScheduleId } });
    if (!emiSchedule) {
      throw new NotFoundException('EMI schedule not found');
    }

    const payments = await this.paymentRepository.find({
      where: { emiSchedule: { id: emiScheduleId } },
      relations: ['student', 'emiSchedule'],
      order: { paymentDate: 'DESC' },
    });

    return payments.map(payment => this.mapPaymentToDto(payment));
  }

  async getPaymentStats(queryDto: PaymentQueryDto): Promise<PaymentStatsDto> {
    const query = this.buildQuery(queryDto);

    // Get basic statistics
    const [totalResult, countResult, modeStats] = await Promise.all([
      query.select('SUM(payment.amountPaid)', 'total').getRawOne(),
      query.select('COUNT(payment.id)', 'count').getRawOne(),
      query
        .select('payment.paymentMode', 'mode')
        .addSelect('COUNT(payment.id)', 'count')
        .addSelect('SUM(payment.amountPaid)', 'amount')
        .groupBy('payment.paymentMode')
        .getRawMany(),
    ]);

    const totalAmount = parseFloat(totalResult?.total || '0');
    const totalPayments = parseInt(countResult?.count || '0');
    const averagePaymentAmount = totalPayments > 0 ? totalAmount / totalPayments : 0;

    // Build payment mode breakdowns
    const paymentsByMode: Record<string, number> = {};
    const amountByMode: Record<string, number> = {};

    modeStats.forEach(stat => {
      paymentsByMode[stat.mode] = parseInt(stat.count);
      amountByMode[stat.mode] = parseFloat(stat.amount);
    });

    // Get daily statistics for the last 30 days
    const dailyStatsQuery = await this.buildQuery(queryDto)
      .select('DATE(payment.paymentDate)', 'date')
      .addSelect('COUNT(payment.id)', 'count')
      .addSelect('SUM(payment.amountPaid)', 'amount')
      .where('payment.paymentDate >= :thirtyDaysAgo', { 
        thirtyDaysAgo: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) 
      })
      .groupBy('DATE(payment.paymentDate)')
      .orderBy('DATE(payment.paymentDate)', 'DESC')
      .getRawMany();

    const dailyStats = dailyStatsQuery.map(stat => ({
      date: stat.date,
      count: parseInt(stat.count),
      amount: parseFloat(stat.amount),
    }));

    return {
      totalAmount,
      totalPayments,
      averagePaymentAmount,
      paymentsByMode,
      amountByMode,
      dailyStats,
    };
  }
}
