import { IsUUID, IsNumber, IsEnum, IsOptional, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMode } from '../enums/payment-mode.enum';

export class CreatePaymentDto {
  @ApiProperty({
    description: 'Student ID',
    example: 'd264c069-3d77-4634-b164-3b07745b9ba6'
  })
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiPropertyOptional({
    description: 'EMI Schedule ID (optional - for specific EMI payments)',
    example: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319'
  })
  @IsUUID()
  @IsOptional()
  emiScheduleId?: string;

  @ApiProperty({
    description: 'Amount paid',
    example: 500,
    minimum: 0.01
  })
  @IsNumber()
  @IsNotEmpty()
  amountPaid: number;

  @ApiProperty({
    description: 'Payment mode',
    enum: PaymentMode,
    example: PaymentMode.CASH
  })
  @IsEnum(PaymentMode)
  @IsNotEmpty()
  paymentMode: PaymentMode;
}
