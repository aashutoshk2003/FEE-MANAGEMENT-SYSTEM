import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Payment } from '../payments/payment.entity';
import { Student } from '../../students/student.entity';

@Entity('receipts')
@Index(['receiptNumber'], { unique: true })
@Index(['paymentId'], { unique: true })
export class Receipt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  receiptNumber: string;

  @OneToOne(() => Payment, { nullable: false })
  @JoinColumn({ name: 'paymentId' })
  payment: Payment;

  @Column({ type: 'uuid' })
  paymentId: string;

  @ManyToOne(() => Student, { nullable: false })
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column({ type: 'uuid' })
  studentId: string;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: false,
  })
  totalAmount: number;

  @CreateDateColumn({
    type: 'timestamp',
  })
  generatedAt: Date;

  @Column({ type: 'varchar', length: 500, nullable: true })
  pdfPath: string;
}
