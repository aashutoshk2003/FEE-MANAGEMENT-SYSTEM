import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicYearService } from './academic-year.service';
import { AcademicYearController } from './academic-year.controller';
import { AcademicYear } from './academic-year.entity';
import { Class } from '../classes/class.entity';
import { StudentClassMapping } from '../../students/student-class-mapping/student-class-mapping.entity';
import { FeeStructure } from '../../fees/fee-structure/fee-structure.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AcademicYear, Class, StudentClassMapping, FeeStructure])],
  controllers: [AcademicYearController],
  providers: [AcademicYearService],
  exports: [AcademicYearService, TypeOrmModule],
})
export class AcademicYearModule {}
