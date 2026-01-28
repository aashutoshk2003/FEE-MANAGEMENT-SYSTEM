import { IsUUID, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudentClassMappingDto {
  @ApiProperty({
    description: 'ID of the student to be mapped',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid'
  })
  @IsUUID()
  @IsNotEmpty()
  @IsString()
  studentId: string;

  @ApiProperty({
    description: 'ID of the class to map the student to',
    example: '123e4567-e89b-12d3-a456-426614174001',
    format: 'uuid'
  })
  @IsUUID()
  @IsNotEmpty()
  @IsString()
  classId: string;

  @ApiProperty({
    description: 'ID of the academic year for this mapping',
    example: '123e4567-e89b-12d3-a456-426614174002',
    format: 'uuid'
  })
  @IsUUID()
  @IsNotEmpty()
  @IsString()
  academicYearId: string;
}

export class CreateStudentClassMappingSchema {
  @ApiProperty({
    description: 'Example request body for creating student class mapping',
    example: {
      studentId: '123e4567-e89b-12d3-a456-426614174000',
      classId: '123e4567-e89b-12d3-a456-426614174001',
      academicYearId: '123e4567-e89b-12d3-a456-426614174002'
    },
    type: 'object',
    required: ['studentId', 'classId', 'academicYearId'],
    properties: {
      studentId: {
        type: 'string',
        format: 'uuid',
        description: 'ID of the student to be mapped'
      },
      classId: {
        type: 'string',
        format: 'uuid',
        description: 'ID of the class to map the student to'
      },
      academicYearId: {
        type: 'string',
        format: 'uuid',
        description: 'ID of the academic year for this mapping'
      }
    }
  })
  example: CreateStudentClassMappingDto;
}
