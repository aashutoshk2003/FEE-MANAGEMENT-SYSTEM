import { IsOptional, IsDateString, IsUUID, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import { PaymentMode } from '../enums/payment-mode.enum';

export class PaymentQueryDto {
  @ApiPropertyOptional({
    description: 'Student ID to filter payments',
    example: 'd264c069-3d77-4634-b164-3b07745b9ba6'
  })
  @IsOptional()
  @IsUUID()
  studentId?: string;

  @ApiPropertyOptional({
    description: 'EMI Schedule ID to filter payments',
    example: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319'
  })
  @IsOptional()
  @IsUUID()
  emiScheduleId?: string;

  @ApiPropertyOptional({
    description: 'Payment mode to filter',
    enum: PaymentMode,
    example: PaymentMode.CASH
  })
  @IsOptional()
  @IsEnum(PaymentMode)
  paymentMode?: PaymentMode;

  @ApiPropertyOptional({
    description: 'Start date for payment date range (YYYY-MM-DD)',
    example: '2026-01-01'
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for payment date range (YYYY-MM-DD)',
    example: '2026-01-31'
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Minimum amount paid',
    example: 100,
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum amount paid',
    example: 50000,
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
    default: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'paymentDate',
    enum: ['paymentDate', 'createdAt', 'amountPaid', 'studentId']
  })
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase())
  sortBy?: string = 'paymentDate';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'DESC',
    enum: ['ASC', 'DESC']
  })
  @IsOptional()
  @Transform(({ value }) => value?.toUpperCase())
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
