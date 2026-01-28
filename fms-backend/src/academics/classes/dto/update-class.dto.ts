import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, IsInt, Min, IsOptional } from 'class-validator';

export class UpdateClassDto {
  @ApiPropertyOptional({ description: 'Class name', example: 'Class 10' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Academic Year ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsOptional()
  academicYearId?: string;

  @ApiPropertyOptional({ description: 'Maximum capacity', example: 40, minimum: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  capacity?: number;

  @ApiPropertyOptional({ description: 'Current strength', example: 25, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  currentStrength?: number;

  @ApiPropertyOptional({ description: 'Active status', example: true })
  @IsOptional()
  isActive?: boolean;
}
