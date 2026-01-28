import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Receipt } from './receipt.entity';
import { ReceiptService } from './receipt.service';
import { ReceiptController } from './receipt.controller';
import { Payment } from '../payments/payment.entity';
import { Student } from '../../students/student.entity';
import { EMISchedule } from '../emi/emi-schedule.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Receipt, Payment, Student, EMISchedule])],
  providers: [ReceiptService],
  controllers: [ReceiptController],
  exports: [ReceiptService],
})
export class ReceiptModule {}
