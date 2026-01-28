import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentDto } from './payment.dto';

export class PaymentListResponseDto {
  @ApiProperty({
    description: 'Array of payments',
    type: [PaymentDto]
  })
  payments: PaymentDto[];

  @ApiProperty({
    description: 'Total number of payments matching the query',
    example: 150
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 15
  })
  totalPages: number;

  @ApiProperty({
    description: 'Whether there are more pages',
    example: true
  })
  hasNext: boolean;

  @ApiProperty({
    description: 'Whether there are previous pages',
    example: false
  })
  hasPrevious: boolean;
}
