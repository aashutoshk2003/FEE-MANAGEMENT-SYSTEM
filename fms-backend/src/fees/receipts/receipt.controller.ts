import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ReceiptService } from './receipt.service';
import * as fs from 'fs';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('receipts')
@Controller('receipts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
export class ReceiptController {
  constructor(private readonly receiptService: ReceiptService) {}

  @Get('by-payment/:paymentId')
  @ApiOperation({ summary: 'Get receipt by payment ID' })
  @ApiParam({ name: 'paymentId', description: 'Payment ID' })
  @ApiResponse({ status: 200, description: 'Receipt retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Receipt not found' })
  async getReceiptByPaymentId(@Param('paymentId') paymentId: string) {
    try {
      const receipt = await this.receiptService.getReceiptByPaymentId(paymentId);
      return {
        success: true,
        message: 'Receipt retrieved successfully',
        data: receipt,
      };
    } catch (error) {
      const statusCode = error instanceof Error && 'status' in error && typeof error.status === 'number' && error.status === 404 ? 404 : 400;
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to retrieve receipt',
        status: statusCode,
      };
    }
  }

  @Get(':receiptId/download')
  @ApiOperation({ summary: 'Download receipt PDF' })
  @ApiParam({ name: 'receiptId', description: 'Receipt ID' })
  @ApiResponse({ status: 200, description: 'Receipt PDF ready for download' })
  @ApiResponse({ status: 404, description: 'Receipt or PDF file not found' })
  async downloadReceipt(
    @Param('receiptId') receiptId: string,
    @Param() params: { receiptId: string },
  ): Promise<{ success: boolean; message: string; data?: { pdfPath: string; fileName: string }; status?: number }> {
    try {
      const pdfPath = await this.receiptService.downloadReceipt(receiptId);

      if (!fs.existsSync(pdfPath)) {
        return {
          success: false,
          message: 'PDF file not found',
          status: 404,
        };
      }

      return {
        success: true,
        message: 'Receipt PDF ready for download',
        data: {
          pdfPath,
          fileName: pdfPath.split('/').pop() || 'receipt.pdf',
        },
      };
    } catch (error) {
      const statusCode = error instanceof Error && 'status' in error && typeof error.status === 'number' && error.status === 404 ? 404 : 400;
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to download receipt',
        status: statusCode,
      };
    }
  }
}
