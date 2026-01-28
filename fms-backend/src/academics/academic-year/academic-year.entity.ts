import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Class } from '../classes/class.entity';
import { StudentClassMapping } from '../../students/student-class-mapping/student-class-mapping.entity';

@Entity('academic_years')
export class AcademicYear {
  @ApiProperty({ 
    example: '550e8400-e29b-41d4-a716-446655440000', 
    description: 'Unique identifier for the academic year',
    format: 'uuid'
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ 
    example: '2024-2025', 
    description: 'Academic year name in format YYYY-YYYY',
    maxLength: 9
  })
  @Column({ type: 'varchar', length: 9, unique: true })
  name: string;

  @ApiProperty({ 
    example: '2024-06-01T00:00:00.000Z', 
    description: 'Start date of the academic year',
    type: Date
  })
  @Column({ type: 'date' })
  startDate: Date;

  @ApiProperty({ 
    example: '2025-05-31T00:00:00.000Z', 
    description: 'End date of the academic year',
    type: Date
  })
  @Column({ type: 'date' })
  endDate: Date;

  @ApiProperty({ 
    example: true, 
    description: 'Whether the academic year is currently active',
    default: false
  })
  @Column({ type: 'boolean', default: false })
  isActive: boolean;

  @ApiProperty({ 
    example: '2024-01-01T00:00:00.000Z', 
    description: 'Date when the academic year was created',
    type: Date
  })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @ApiProperty({ 
    example: '2024-01-01T00:00:00.000Z', 
    description: 'Date when the academic year was last updated',
    type: Date
  })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => Class, classEntity => classEntity.academicYear)
  classes: Class[];

  @OneToMany(() => StudentClassMapping, mapping => mapping.academicYear)
  studentClassMappings: StudentClassMapping[];
}
