import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn } from 'typeorm';
import { Student } from '../student.entity';
import { Class } from '../../academics/classes/class.entity';
import { AcademicYear } from '../../academics/academic-year/academic-year.entity';

@Entity('student_class_mappings')
export class StudentClassMapping {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Student, { eager: true, cascade: true })
  student: Student;

  @Column({ type: 'uuid' })
  studentId: string;

  @ManyToOne(() => Class, { eager: true, cascade: true })
  class: Class;

  @Column({ type: 'uuid' })
  classId: string;

  @ManyToOne(() => AcademicYear, { eager: true, cascade: true })
  academicYear: AcademicYear;

  @Column({ type: 'uuid' })
  academicYearId: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  assignedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  unassignedAt: Date;
}
