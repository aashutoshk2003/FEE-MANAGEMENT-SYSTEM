import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';

export class DownloadReceiptDto {
  @ApiProperty({
    description: 'Receipt ID',
    example: 'd264c069-3d77-4634-b164-3b07745b9ba6',
  })
  @IsUUID()
  @IsNotEmpty()
  receiptId: string;
}
