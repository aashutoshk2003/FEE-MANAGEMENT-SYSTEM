import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LateFee } from './late-fee.entity';
import { LateFeeType } from './enums/late-fee-type.enum';

@Injectable()
export class LateFeeService {
  constructor(
    @InjectRepository(LateFee)
    private readonly lateFeeRepository: Repository<LateFee>,
  ) {}

  async detectOverdueEMI(emiScheduleId: string): Promise<boolean> {
    const emiSchedule = await this.getEMISchedule(emiScheduleId);
    if (!emiSchedule) {
      return false;
    }

    const today = new Date();
    const dueDate = new Date(emiSchedule.dueDate);
    
    return today > dueDate && emiSchedule.status !== 'PAID';
  }

  async applyFlatLateFee(emiScheduleId: string, flatAmount: number): Promise<LateFee> {
    const existingLateFee = await this.lateFeeRepository.findOne({
      where: {
        emiSchedule: { id: emiScheduleId },
        isPaid: false,
      },
    });

    if (existingLateFee) {
      return existingLateFee;
    }

    const isOverdue = await this.detectOverdueEMI(emiScheduleId);
    if (!isOverdue) {
      throw new Error('EMI is not overdue');
    }

    const lateFee = this.lateFeeRepository.create({
      emiSchedule: { id: emiScheduleId },
      lateFeeType: LateFeeType.FLAT,
      lateFeeValue: flatAmount,
      calculatedLateFee: flatAmount,
      appliedDate: new Date(),
      isPaid: false,
    });

    return await this.lateFeeRepository.save(lateFee);
  }

  async applyPercentageLateFee(emiScheduleId: string, percentage: number): Promise<LateFee> {
    const existingLateFee = await this.lateFeeRepository.findOne({
      where: {
        emiSchedule: { id: emiScheduleId },
        isPaid: false,
      },
    });

    if (existingLateFee) {
      return existingLateFee;
    }

    const isOverdue = await this.detectOverdueEMI(emiScheduleId);
    if (!isOverdue) {
      throw new Error('EMI is not overdue');
    }

    const emiSchedule = await this.getEMISchedule(emiScheduleId);
    const installmentAmount = parseFloat(emiSchedule.installmentAmount);
    const calculatedLateFee = Math.round((installmentAmount * percentage) / 100 * 100) / 100;

    const lateFee = this.lateFeeRepository.create({
      emiSchedule: { id: emiScheduleId },
      lateFeeType: LateFeeType.PERCENTAGE,
      lateFeeValue: percentage,
      calculatedLateFee,
      appliedDate: new Date(),
      isPaid: false,
    });

    return await this.lateFeeRepository.save(lateFee);
  }

  async getUnpaidLateFees(emiScheduleId: string): Promise<LateFee[]> {
    return await this.lateFeeRepository.find({
      where: {
        emiSchedule: { id: emiScheduleId },
        isPaid: false,
      },
    });
  }

  async markLateFeeAsPaid(lateFeeId: string): Promise<void> {
    await this.lateFeeRepository.update(lateFeeId, { isPaid: true });
  }

  async calculateTotalPayable(emiScheduleId: string): Promise<{ baseAmount: number; lateFeeAmount: number; totalAmount: number }> {
    const emiSchedule = await this.getEMISchedule(emiScheduleId);
    const baseAmount = parseFloat(emiSchedule.installmentAmount);
    
    const unpaidLateFees = await this.getUnpaidLateFees(emiScheduleId);
    const lateFeeAmount = unpaidLateFees.reduce((sum, fee) => sum + parseFloat(fee.calculatedLateFee.toString()), 0);
    
    return {
      baseAmount,
      lateFeeAmount,
      totalAmount: baseAmount + lateFeeAmount,
    };
  }

  private async getEMISchedule(emiScheduleId: string): Promise<any> {
    return await this.lateFeeRepository.query(
      'SELECT * FROM emi_schedules WHERE id = $1',
      [emiScheduleId]
    ).then(result => result[0]);
  }
}
