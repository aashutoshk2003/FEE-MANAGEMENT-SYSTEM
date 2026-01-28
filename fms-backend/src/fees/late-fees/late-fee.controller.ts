import { Controller, Post, Get, Param, Body, HttpException, HttpStatus, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { LateFeeService } from './late-fee.service';
import { LateFeeType } from './enums/late-fee-type.enum';
import { ApplyFlatLateFeeDto } from './dto/apply-flat-late-fee.dto';
import { ApplyPercentageLateFeeDto } from './dto/apply-percentage-late-fee.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { BaseController } from '../../common/base/base.controller';
import { RESPONSE_MESSAGES } from '../../common/constants/response-messages.constants';

@ApiTags('late-fees')
@Controller('fees/late-fees')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@Roles(Role.ADMIN)
export class LateFeeController extends BaseController {
  constructor(private readonly lateFeeService: LateFeeService) {
    super();
  }

  @Post('apply-flat/:emiScheduleId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Apply flat late fee to EMI schedule' })
  @ApiParam({ name: 'emiScheduleId', description: 'EMI schedule ID' })
  @ApiBody({ type: ApplyFlatLateFeeDto })
  @ApiResponse({ status: 200, description: 'Flat late fee applied successfully' })
  @ApiResponse({ status: 404, description: 'EMI schedule not found' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid amount' })
  async applyFlatLateFee(
    @Param('emiScheduleId') emiScheduleId: string,
    @Body() applyFlatLateFeeDto: ApplyFlatLateFeeDto,
  ) {
    return this.handleOperation(
      () => this.lateFeeService.applyFlatLateFee(emiScheduleId, applyFlatLateFeeDto.amount),
      RESPONSE_MESSAGES.FEE_APPLIED_SUCCESS('Flat late')
    );
  }

  @Post('apply-percentage/:emiScheduleId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Apply percentage late fee to EMI schedule' })
  @ApiParam({ name: 'emiScheduleId', description: 'EMI schedule ID' })
  @ApiBody({ type: ApplyPercentageLateFeeDto })
  @ApiResponse({ status: 200, description: 'Percentage late fee applied successfully' })
  @ApiResponse({ status: 404, description: 'EMI schedule not found' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid percentage' })
  async applyPercentageLateFee(
    @Param('emiScheduleId') emiScheduleId: string,
    @Body() applyPercentageLateFeeDto: ApplyPercentageLateFeeDto,
  ) {
    return this.handleOperation(
      () => this.lateFeeService.applyPercentageLateFee(emiScheduleId, applyPercentageLateFeeDto.percentage),
      RESPONSE_MESSAGES.FEE_APPLIED_SUCCESS('Percentage late')
    );
  }

  @Get('unpaid/:emiScheduleId')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Get unpaid late fees for EMI schedule' })
  @ApiParam({ name: 'emiScheduleId', description: 'EMI schedule ID' })
  @ApiResponse({ status: 200, description: 'Unpaid late fees retrieved successfully' })
  @ApiResponse({ status: 404, description: 'EMI schedule not found' })
  async getUnpaidLateFees(@Param('emiScheduleId') emiScheduleId: string) {
    return this.handleOperation(
      () => this.lateFeeService.getUnpaidLateFees(emiScheduleId),
      RESPONSE_MESSAGES.RETRIEVE_ALL_SUCCESS('Unpaid late fees')
    );
  }

  @Post('mark-paid/:lateFeeId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Mark late fee as paid' })
  @ApiParam({ name: 'lateFeeId', description: 'Late fee ID' })
  @ApiResponse({ status: 200, description: 'Late fee marked as paid successfully' })
  @ApiResponse({ status: 404, description: 'Late fee not found' })
  async markLateFeeAsPaid(@Param('lateFeeId') lateFeeId: string) {
    return this.handleDelete(
      () => this.lateFeeService.markLateFeeAsPaid(lateFeeId),
      RESPONSE_MESSAGES.MARK_PAID_SUCCESS('Late fee')
    );
  }

  @Get('calculate-total/:emiScheduleId')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Calculate total payable amount for EMI schedule' })
  @ApiParam({ name: 'emiScheduleId', description: 'EMI schedule ID' })
  @ApiResponse({ status: 200, description: 'Total payable amount calculated successfully' })
  @ApiResponse({ status: 404, description: 'EMI schedule not found' })
  async calculateTotalPayable(@Param('emiScheduleId') emiScheduleId: string) {
    return this.handleOperation(
      () => this.lateFeeService.calculateTotalPayable(emiScheduleId),
      RESPONSE_MESSAGES.CALCULATION_SUCCESS('Total payable amount')
    );
  }

  @Get('check-overdue/:emiScheduleId')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Check if EMI schedule is overdue' })
  @ApiParam({ name: 'emiScheduleId', description: 'EMI schedule ID' })
  @ApiResponse({ status: 200, description: 'EMI overdue status checked successfully' })
  @ApiResponse({ status: 404, description: 'EMI schedule not found' })
  async checkOverdueEMI(@Param('emiScheduleId') emiScheduleId: string) {
    return this.handleOperation(
      async () => {
        const isOverdue = await this.lateFeeService.detectOverdueEMI(emiScheduleId);
        return { isOverdue };
      },
      RESPONSE_MESSAGES.STATUS_CHECK_SUCCESS('EMI overdue')
    );
  }
}
