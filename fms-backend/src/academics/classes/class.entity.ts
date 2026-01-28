import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { AcademicYear } from '../academic-year/academic-year.entity';

@Entity('classes')
export class Class {
  @ApiProperty({ description: 'Class ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Class name', example: 'Class 10' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ description: 'Academic Year', type: () => AcademicYear })
  @ManyToOne(() => AcademicYear, { nullable: false })
  academicYear: AcademicYear;

  @ApiProperty({ description: 'Maximum capacity', example: 40 })
  @Column({ type: 'integer' })
  capacity: number;

  @ApiProperty({ description: 'Current strength', example: 25, default: 0 })
  @Column({ type: 'integer', default: 0 })
  currentStrength: number;

  @ApiProperty({ description: 'Active status', example: true, default: true })
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
