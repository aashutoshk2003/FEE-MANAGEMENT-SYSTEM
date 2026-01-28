import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentClassMappingService } from './student-class-mapping.service';
import { StudentClassMappingController } from './student-class-mapping.controller';
import { StudentClassMapping } from './student-class-mapping.entity';
import { StudentModule } from '../student.module';
import { ClassModule } from '../../academics/classes/class.module';
import { AcademicYearModule } from '../../academics/academic-year/academic-year.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StudentClassMapping]),
    StudentModule,
    ClassModule,
    AcademicYearModule,
  ],
  controllers: [StudentClassMappingController],
  providers: [StudentClassMappingService],
})
export class StudentClassMappingModule {}
