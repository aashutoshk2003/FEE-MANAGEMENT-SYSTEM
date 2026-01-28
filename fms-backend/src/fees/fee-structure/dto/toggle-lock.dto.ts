import { IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ToggleLockDto {
  @ApiPropertyOptional({ 
    description: 'Set lock status (optional, will toggle if not provided)', 
    example: true 
  })
  @IsOptional()
  @IsBoolean()
  isLocked?: boolean;
}
