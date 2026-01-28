import { Payment } from '../payment.entity';
import { EMISchedule } from '../../emi/emi-schedule.entity';

export class PaymentResponseDto {
  payment: Payment;
  emiSchedule?: EMISchedule;
}
