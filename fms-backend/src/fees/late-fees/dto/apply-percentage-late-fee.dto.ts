import { IsNumber, Min, Max, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyPercentageLateFeeDto {
  @ApiProperty({ 
    description: 'Percentage late fee to apply', 
    example: 10,
    minimum: 0,
    maximum: 100
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsNotEmpty()
  percentage: number;
}
