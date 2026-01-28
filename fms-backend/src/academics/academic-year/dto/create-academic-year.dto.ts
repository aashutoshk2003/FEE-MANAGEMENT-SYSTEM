import { IsString, IsDateString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAcademicYearDto {
  @ApiProperty({ 
    example: '2024-2025', 
    description: 'Academic year name in format YYYY-YYYY',
    pattern: '^\\d{4}-\\d{4}$'
  })
  @IsString()
  @Matches(/^\d{4}-\d{4}$/, {
    message: 'Name must be in format YYYY-YYYY (e.g., 2024-2025)'
  })
  name: string;

  @ApiProperty({ 
    example: '2024-06-01', 
    description: 'Start date of the academic year',
    format: 'date'
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({ 
    example: '2025-05-31', 
    description: 'End date of the academic year',
    format: 'date'
  })
  @IsDateString()
  endDate: string;
}
