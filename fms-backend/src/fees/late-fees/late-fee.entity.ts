import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { LateFeeType } from './enums/late-fee-type.enum';
import { EMISchedule } from '../emi/emi-schedule.entity';

@Entity('late_fees')
export class LateFee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => EMISchedule)
  emiSchedule: EMISchedule;

  @Column({
    type: 'enum',
    enum: LateFeeType,
  })
  lateFeeType: LateFeeType;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
  })
  lateFeeValue: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
  })
  calculatedLateFee: number;

  @Column({
    type: 'date',
  })
  appliedDate: Date;

  @Column({
    type: 'boolean',
    default: false,
  })
  isPaid: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
