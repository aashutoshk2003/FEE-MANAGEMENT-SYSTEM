import { IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ToggleActiveDto {
  @ApiPropertyOptional({ 
    description: 'Set active status (optional, will toggle if not provided)', 
    example: true 
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
