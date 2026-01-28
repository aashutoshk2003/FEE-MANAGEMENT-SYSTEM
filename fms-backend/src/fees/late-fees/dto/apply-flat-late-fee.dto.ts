import { IsNumber, Min, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyFlatLateFeeDto {
  @ApiProperty({ 
    description: 'Flat late fee amount to apply', 
    example: 500,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  amount: number;
}
