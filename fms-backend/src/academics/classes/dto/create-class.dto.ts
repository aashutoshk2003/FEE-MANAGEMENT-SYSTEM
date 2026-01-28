import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsInt, Min } from 'class-validator';

export class CreateClassDto {
  @ApiProperty({ description: 'Class name', example: 'Class 10' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Academic Year ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  academicYearId: string;

  @ApiProperty({ description: 'Maximum capacity', example: 40, minimum: 1 })
  @IsInt()
  @Min(1)
  capacity: number;
}
