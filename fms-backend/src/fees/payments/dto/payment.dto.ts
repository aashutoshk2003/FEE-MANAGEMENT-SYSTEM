import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMode } from '../enums/payment-mode.enum';

export class PaymentDto {
  @ApiProperty({
    description: 'Payment ID',
    example: '722774a8-ba59-4027-9295-f2f858035b48'
  })
  id: string;

  @ApiProperty({
    description: 'Student ID',
    example: 'd264c069-3d77-4634-b164-3b07745b9ba6'
  })
  studentId: string;

  @ApiPropertyOptional({
    description: 'EMI Schedule ID',
    example: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319'
  })
  emiScheduleId?: string;

  @ApiProperty({
    description: 'Amount paid',
    example: 500.00
  })
  amountPaid: number;

  @ApiProperty({
    description: 'Payment mode',
    enum: PaymentMode,
    example: PaymentMode.CASH
  })
  paymentMode: PaymentMode;

  @ApiProperty({
    description: 'Payment date',
    example: '2026-01-22T04:46:57.271Z'
  })
  paymentDate: Date;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-01-22T04:46:57.271Z'
  })
  createdAt: Date;
}
