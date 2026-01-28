import { ApiProperty } from '@nestjs/swagger';

export class PaymentInfoDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  amountPaid: string;

  @ApiProperty()
  paymentMode: string;

  @ApiProperty()
  paymentDate: string;
}

export class StudentInfoDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  studentId: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  dateOfBirth: string;

  @ApiProperty()
  gender: string;

  @ApiProperty()
  guardianName: string;

  @ApiProperty()
  guardianPhone: string;

  @ApiProperty()
  guardianEmail: string;

  @ApiProperty()
  status: string;
}

export class ReceiptResponseDto {
  @ApiProperty({
    description: 'Receipt ID',
    example: 'd264c069-3d77-4634-b164-3b07745b9ba6',
  })
  id: string;

  @ApiProperty({
    description: 'Receipt number format: FMS/YYYY-YY/CODE/XXXXXX',
    example: 'FMS/2025-26/10A/000123',
  })
  receiptNumber: string;

  @ApiProperty({ type: PaymentInfoDto })
  payment: PaymentInfoDto;

  @ApiProperty({ type: StudentInfoDto })
  student: StudentInfoDto;

  @ApiProperty({
    description: 'Total amount in receipt',
    example: '5000.50',
  })
  totalAmount: string;

  @ApiProperty({
    description: 'Receipt generation timestamp',
    example: '2025-01-22T10:30:00.000Z',
  })
  generatedAt: string;

  @ApiProperty({
    description: 'PDF file path',
    example: '/uploads/receipts/FMS_2025-26_10A_000123.pdf',
  })
  pdfPath: string;
}
