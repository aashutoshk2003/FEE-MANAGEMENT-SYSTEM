import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Student } from '../../students/student.entity';
import { EMISchedule } from '../emi/emi-schedule.entity';
import { PaymentMode } from './enums/payment-mode.enum';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Student, { nullable: false })
  student: Student;

  @ManyToOne(() => EMISchedule, { nullable: true })
  emiSchedule: EMISchedule;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
  })
  amountPaid: number;

  @Column({
    type: 'enum',
    enum: PaymentMode,
    nullable: false,
  })
  paymentMode: PaymentMode;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  paymentDate: Date;

  @CreateDateColumn({
    type: 'timestamp',
  })
  createdAt: Date;
}
