import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Payment } from './payment.entity';
import { Student } from '../../students/student.entity';
import { EMISchedule } from '../emi/emi-schedule.entity';
import { ReceiptModule } from '../receipts/receipt.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Student, EMISchedule]),
    ReceiptModule,
  ],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
