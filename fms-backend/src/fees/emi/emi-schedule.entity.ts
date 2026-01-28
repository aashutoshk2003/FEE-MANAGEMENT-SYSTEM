import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Student } from '../../students/student.entity';
import { Class } from '../../academics/classes/class.entity';
import { AcademicYear } from '../../academics/academic-year/academic-year.entity';
import { FeeStructure } from '../fee-structure/fee-structure.entity';

export enum EMIStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
}

@Entity('emi_schedules')
export class EMISchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Student, { nullable: false })
  student: Student;

  @Column({ type: 'uuid' })
  studentId: string;

  @ManyToOne(() => Class, { nullable: false })
  class: Class;

  @Column({ type: 'uuid' })
  classId: string;

  @ManyToOne(() => AcademicYear, { nullable: false })
  academicYear: AcademicYear;

  @Column({ type: 'uuid' })
  academicYearId: string;

  @ManyToOne(() => FeeStructure, { nullable: false })
  feeStructure: FeeStructure;

  @Column({ type: 'uuid' })
  feeStructureId: string;

  @Column({ type: 'integer' })
  installmentNumber: number;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  installmentAmount: number;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ type: 'enum', enum: EMIStatus, default: EMIStatus.PENDING })
  status: EMIStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
