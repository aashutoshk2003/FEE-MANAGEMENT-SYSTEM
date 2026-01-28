import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { Student } from '../students/student.entity';
import { FeeStructure } from '../fees/fee-structure/fee-structure.entity';
import { EMISchedule } from '../fees/emi/emi-schedule.entity';
import { Payment } from '../fees/payments/payment.entity';
import { LateFee } from '../fees/late-fees/late-fee.entity';
import { Class } from '../academics/classes/class.entity';
import { AcademicYear } from '../academics/academic-year/academic-year.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Student,
      FeeStructure,
      EMISchedule,
      Payment,
      LateFee,
      Class,
      AcademicYear,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
