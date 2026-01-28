import { IsString, IsEmail, IsEnum, IsNotEmpty, MinLength, Matches, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../common/enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'John Doe', description: 'User full name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ 
    example: 'Password123!', 
    description: 'User password (min 8 chars, uppercase, lowercase, number, special char)' 
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password: string;

  @ApiProperty({ example: 'Password123!', description: 'Confirm password' })
  @IsString()
  @IsNotEmpty()
  confirmPassword: string;

  @ApiProperty({ enum: Role, example: Role.STUDENT, description: 'User role (optional, defaults to STUDENT)', required: false })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
