import { ApiProperty } from '@nestjs/swagger';

export class PaymentStatsDto {
  @ApiProperty({
    description: 'Total amount collected',
    example: 150000.50
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Total number of payments',
    example: 125
  })
  totalPayments: number;

  @ApiProperty({
    description: 'Average payment amount',
    example: 1200.04
  })
  averagePaymentAmount: number;

  @ApiProperty({
    description: 'Payments by mode',
    type: 'object',
    additionalProperties: true,
    example: {
      CASH: 45,
      UPI: 38,
      BANK_TRANSFER: 25,
      CHEQUE: 12,
      CARD: 5
    }
  })
  paymentsByMode: Record<string, number>;

  @ApiProperty({
    description: 'Amount by mode',
    type: 'object',
    additionalProperties: true,
    example: {
      CASH: 54000.00,
      UPI: 45600.00,
      BANK_TRANSFER: 30000.00,
      CHEQUE: 15000.00,
      CARD: 5400.50
    }
  })
  amountByMode: Record<string, number>;

  @ApiProperty({
    description: 'Daily payment statistics for the last 30 days',
    type: 'array',
    example: [
      {
        date: '2026-01-22',
        count: 8,
        amount: 12500.00
      },
      {
        date: '2026-01-21',
        count: 5,
        amount: 8500.00
      }
    ]
  })
  dailyStats: Array<{
    date: string;
    count: number;
    amount: number;
  }>;
}
