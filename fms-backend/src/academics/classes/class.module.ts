import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassService } from './class.service';
import { ClassController } from './class.controller';
import { Class } from './class.entity';
import { AcademicYear } from '../academic-year/academic-year.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Class, AcademicYear])],
  controllers: [ClassController],
  providers: [ClassService],
  exports: [TypeOrmModule],
})
export class ClassModule {}
