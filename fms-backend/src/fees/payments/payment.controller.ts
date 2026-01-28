import { Controller, Post, Get, Query, Param, Body, HttpCode, HttpStatus, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentQueryDto } from './dto/payment-query.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { PaymentListResponseDto } from './dto/payment-list-response.dto';
import { PaymentDto } from './dto/payment.dto';
import { PaymentStatsDto } from './dto/payment-stats.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiBody({
    type: CreatePaymentDto,
    examples: {
      emiPayment: {
        summary: 'EMI Payment Example',
        description: 'Example for making a partial EMI payment',
        value: {
          studentId: 'd264c069-3d77-4634-b164-3b07745b9ba6',
          emiScheduleId: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319',
          amountPaid: 500,
          paymentMode: 'CASH'
        }
      },
      fullPayment: {
        summary: 'Full Payment Example',
        description: 'Example for making a full payment without specific EMI',
        value: {
          studentId: 'd264c069-3d77-4634-b164-3b07745b9ba6',
          amountPaid: 50000,
          paymentMode: 'UPI'
        }
      }
    }
  })
  @ApiResponse({
    status: 201,
    description: 'Payment processed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Payment processed successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '722774a8-ba59-4027-9295-f2f858035b48' },
            amountPaid: { type: 'number', example: 500 },
            paymentMode: { type: 'string', example: 'CASH' },
            paymentDate: { type: 'string', example: '2026-01-22T04:46:57.271Z' },
            createdAt: { type: 'string', example: '2026-01-22T04:46:57.271Z' },
            emiSchedule: {
              type: 'object',
              properties: {
                id: { type: 'string', example: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319' },
                paidAmount: { type: 'string', example: '500.00' },
                status: { type: 'string', example: 'PARTIAL' },
                installmentAmount: { type: 'string', example: '19583.33' },
                dueDate: { type: 'string', example: '2026-01-21' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid payment data',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Amount paid must be greater than 0' }
      }
    }
  })
  async createPayment(@Body() createPaymentDto: CreatePaymentDto) {
    try {
      const paymentResponse: PaymentResponseDto = await this.paymentService.createPayment(createPaymentDto);
      return {
        success: true,
        message: 'Payment processed successfully',
        data: {
          ...paymentResponse.payment,
          emiSchedule: paymentResponse.emiSchedule
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get all payments with pagination and filtering',
    description: 'Retrieve a paginated list of payments with optional filtering by student, date range, amount, and payment mode'
  })
  @ApiQuery({ name: 'studentId', required: false, description: 'Filter by student ID' })
  @ApiQuery({ name: 'emiScheduleId', required: false, description: 'Filter by EMI schedule ID' })
  @ApiQuery({ name: 'paymentMode', required: false, description: 'Filter by payment mode' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date for payment date range (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date for payment date range (YYYY-MM-DD)' })
  @ApiQuery({ name: 'minAmount', required: false, description: 'Minimum amount filter' })
  @ApiQuery({ name: 'maxAmount', required: false, description: 'Maximum amount filter' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10, max: 100)' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort field (default: paymentDate)' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order: ASC or DESC (default: DESC)' })
  @ApiResponse({
    status: 200,
    description: 'Payments retrieved successfully',
    type: PaymentListResponseDto
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid query parameters',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Invalid date format' }
      }
    }
  })
  async getPayments(@Query() queryDto: PaymentQueryDto) {
    try {
      const result = await this.paymentService.getPayments(queryDto);
      return {
        success: true,
        message: 'Payments retrieved successfully',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment by ID',
    description: 'Retrieve a specific payment by its unique identifier'
  })
  @ApiParam({
    name: 'id',
    description: 'Payment ID',
    example: '722774a8-ba59-4027-9295-f2f858035b48'
  })
  @ApiResponse({
    status: 200,
    description: 'Payment retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Payment retrieved successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '722774a8-ba59-4027-9295-f2f858035b48' },
            studentId: { type: 'string', example: 'd264c069-3d77-4634-b164-3b07745b9ba6' },
            emiScheduleId: { type: 'string', example: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319' },
            amountPaid: { type: 'number', example: 500.00 },
            paymentMode: { type: 'string', example: 'CASH' },
            paymentDate: { type: 'string', example: '2026-01-22T04:46:57.271Z' },
            createdAt: { type: 'string', example: '2026-01-22T04:46:57.271Z' }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 404,
    description: 'Payment not found',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Payment not found' }
      }
    }
  })
  async getPaymentById(@Param('id') id: string) {
    try {
      const payment = await this.paymentService.getPaymentById(id);
      return {
        success: true,
        message: 'Payment retrieved successfully',
        data: payment
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('student/:studentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payments by student',
    description: 'Retrieve all payments for a specific student with pagination and filtering'
  })
  @ApiParam({
    name: 'studentId',
    description: 'Student ID',
    example: 'd264c069-3d77-4634-b164-3b07745b9ba6'
  })
  @ApiQuery({ name: 'paymentMode', required: false, description: 'Filter by payment mode' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date for payment date range (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date for payment date range (YYYY-MM-DD)' })
  @ApiQuery({ name: 'minAmount', required: false, description: 'Minimum amount filter' })
  @ApiQuery({ name: 'maxAmount', required: false, description: 'Maximum amount filter' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10, max: 100)' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort field (default: paymentDate)' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Sort order: ASC or DESC (default: DESC)' })
  @ApiResponse({
    status: 200,
    description: 'Student payments retrieved successfully',
    type: PaymentListResponseDto
  })
  @ApiResponse({
    status: 404,
    description: 'Student not found',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Student not found' }
      }
    }
  })
  async getPaymentsByStudent(
    @Param('studentId') studentId: string,
    @Query() queryDto: PaymentQueryDto
  ) {
    try {
      const result = await this.paymentService.getPaymentsByStudent(studentId, queryDto);
      return {
        success: true,
        message: 'Student payments retrieved successfully',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('emi/:emiScheduleId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payments by EMI schedule',
    description: 'Retrieve all payments for a specific EMI schedule'
  })
  @ApiParam({
    name: 'emiScheduleId',
    description: 'EMI Schedule ID',
    example: 'a8bba085-ad91-46e2-9d7a-c8a00dc10319'
  })
  @ApiResponse({
    status: 200,
    description: 'EMI payments retrieved successfully',
    type: [PaymentDto]
  })
  @ApiResponse({
    status: 404,
    description: 'EMI schedule not found',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'EMI schedule not found' }
      }
    }
  })
  async getPaymentsByEMI(@Param('emiScheduleId') emiScheduleId: string) {
    try {
      const payments = await this.paymentService.getPaymentsByEMI(emiScheduleId);
      return {
        success: true,
        message: 'EMI payments retrieved successfully',
        data: payments
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('stats/summary')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment statistics',
    description: 'Retrieve comprehensive payment statistics including totals, averages, and breakdowns by payment mode'
  })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date for statistics (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date for statistics (YYYY-MM-DD)' })
  @ApiQuery({ name: 'studentId', required: false, description: 'Filter statistics by student ID' })
  @ApiResponse({
    status: 200,
    description: 'Payment statistics retrieved successfully',
    type: PaymentStatsDto
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid date parameters',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Invalid date format' }
      }
    }
  })
  async getPaymentStats(@Query() queryDto: PaymentQueryDto) {
    try {
      const stats = await this.paymentService.getPaymentStats(queryDto);
      return {
        success: true,
        message: 'Payment statistics retrieved successfully',
        data: stats
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}
