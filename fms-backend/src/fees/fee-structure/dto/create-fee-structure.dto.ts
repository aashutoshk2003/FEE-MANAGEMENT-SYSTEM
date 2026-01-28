import { IsString, IsNotEmpty, IsNumber, IsOptional, IsUUID, Min, Max } from 'class-validator';

export class CreateFeeStructureDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUUID()
  @IsNotEmpty()
  classId: string;

  @IsNumber()
  @Min(0)
  @Max(999999.99)
  tuitionFee: number;

  @IsNumber()
  @Min(0)
  @Max(999999.99)
  labFee: number;

  @IsNumber()
  @Min(0)
  @Max(999999.99)
  transportFee: number;

  @IsNumber()
  @Min(0)
  @Max(999999.99)
  miscFee: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  totalFee?: number;
}
