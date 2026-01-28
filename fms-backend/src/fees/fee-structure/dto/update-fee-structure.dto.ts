import { IsString, IsOptional, IsNumber, IsUUID, Min, Max } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { CreateFeeStructureDto } from './create-fee-structure.dto';

export class UpdateFeeStructureDto extends PartialType(CreateFeeStructureDto) {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUUID()
  classId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  tuitionFee?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  labFee?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  transportFee?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  miscFee?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  totalFee?: number;
}
