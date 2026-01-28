import { IsString, IsDateString, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({
    description: 'First name of the student',
    example: 'John',
  })
  @IsString()
  firstName: string;

  @ApiProperty({
    description: 'Last name of the student',
    example: 'Doe',
  })
  @IsString()
  lastName: string;

  @ApiProperty({
    description: 'Date of birth of the student',
    example: '2010-01-15',
  })
  @IsDateString()
  dateOfBirth: string;

  @ApiPropertyOptional({
    description: 'Gender of the student',
    example: 'MALE',
  })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({
    description: 'Full name of the guardian',
    example: 'Jane Doe',
  })
  @IsString()
  guardianName: string;

  @ApiProperty({
    description: 'Phone number of the guardian',
    example: '+1234567890',
  })
  @IsString()
  guardianPhone: string;

  @ApiPropertyOptional({
    description: 'Email address of the guardian',
    example: 'jane.doe@example.com',
  })
  @IsOptional()
  @IsEmail()
  guardianEmail?: string;
}
