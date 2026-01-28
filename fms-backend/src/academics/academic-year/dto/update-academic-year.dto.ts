import { IsString, IsDateString, Matches, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAcademicYearDto {
  @ApiProperty({ 
    example: '2024-2025', 
    description: 'Academic year name in format YYYY-YYYY',
    pattern: '^\\d{4}-\\d{4}$',
    required: false
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{4}$/, {
    message: 'Name must be in format YYYY-YYYY (e.g., 2024-2025)'
  })
  name?: string;

  @ApiProperty({ 
    example: '2024-06-01', 
    description: 'Start date of the academic year',
    format: 'date',
    required: false
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ 
    example: '2025-05-31', 
    description: 'End date of the academic year',
    format: 'date',
    required: false
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ 
    example: true, 
    description: 'Whether the academic year is active',
    required: false
  })
  @IsOptional()
  isActive?: boolean;
}
