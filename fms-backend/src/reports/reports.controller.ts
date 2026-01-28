import { Controller, Get, Query, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiQuery, ApiResponse, ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('student-wise-fee-status')
  @ApiOperation({ summary: 'Generate student-wise fee status report' })
  @ApiQuery({ name: 'fromDate', required: false, type: Date, description: 'Filter by start date' })
  @ApiQuery({ name: 'toDate', required: false, type: Date, description: 'Filter by end date' })
  @ApiResponse({ status: 200, description: 'Student-wise fee status report generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getStudentWiseFeeStatus(
    @Query('fromDate') fromDate?: Date,
    @Query('toDate') toDate?: Date,
  ) {
    try {
      const data = await this.reportsService.getStudentWiseFeeStatus(fromDate, toDate);
      return {
        success: true,
        message: 'Report generated successfully',
        data,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to generate student-wise fee status report',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('class-wise-fee-collection')
  @ApiOperation({ summary: 'Generate class-wise fee collection report' })
  @ApiQuery({ name: 'fromDate', required: false, type: Date, description: 'Filter by start date' })
  @ApiQuery({ name: 'toDate', required: false, type: Date, description: 'Filter by end date' })
  @ApiResponse({ status: 200, description: 'Class-wise fee collection report generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getClassWiseFeeCollection(
    @Query('fromDate') fromDate?: Date,
    @Query('toDate') toDate?: Date,
  ) {
    try {
      const data = await this.reportsService.getClassWiseFeeCollection(fromDate, toDate);
      return {
        success: true,
        message: 'Report generated successfully',
        data,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to generate class-wise fee collection report',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('academic-year-summary')
  @ApiOperation({ summary: 'Generate academic year summary report' })
  @ApiQuery({ name: 'fromDate', required: false, type: Date, description: 'Filter by start date' })
  @ApiQuery({ name: 'toDate', required: false, type: Date, description: 'Filter by end date' })
  @ApiResponse({ status: 200, description: 'Academic year summary report generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getAcademicYearSummary(
    @Query('fromDate') fromDate?: Date,
    @Query('toDate') toDate?: Date,
  ) {
    try {
      const data = await this.reportsService.getAcademicYearSummary(fromDate, toDate);
      return {
        success: true,
        message: 'Report generated successfully',
        data,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to generate academic year summary report',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('paid-vs-pending')
  @ApiOperation({ summary: 'Generate paid vs pending fees report' })
  @ApiQuery({ name: 'fromDate', required: false, type: Date, description: 'Filter by start date' })
  @ApiQuery({ name: 'toDate', required: false, type: Date, description: 'Filter by end date' })
  @ApiResponse({ status: 200, description: 'Paid vs pending report generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getPaidVsPendingReport(
    @Query('fromDate') fromDate?: Date,
    @Query('toDate') toDate?: Date,
  ) {
    try {
      const data = await this.reportsService.getPaidVsPendingReport(fromDate, toDate);
      return {
        success: true,
        message: 'Report generated successfully',
        data,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to generate paid vs pending report',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('late-fee-collection')
  @ApiOperation({ summary: 'Generate late fee collection report' })
  @ApiQuery({ name: 'fromDate', required: false, type: Date, description: 'Filter by start date' })
  @ApiQuery({ name: 'toDate', required: false, type: Date, description: 'Filter by end date' })
  @ApiResponse({ status: 200, description: 'Late fee collection report generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getLateFeeCollectionReport(
    @Query('fromDate') fromDate?: Date,
    @Query('toDate') toDate?: Date,
  ) {
    try {
      const data = await this.reportsService.getLateFeeCollectionReport(fromDate, toDate);
      return {
        success: true,
        message: 'Report generated successfully',
        data,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to generate late fee collection report',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('emi-outstanding')
  @ApiOperation({ summary: 'Generate EMI outstanding report' })
  @ApiQuery({ name: 'fromDate', required: false, type: Date, description: 'Filter by start date' })
  @ApiQuery({ name: 'toDate', required: false, type: Date, description: 'Filter by end date' })
  @ApiResponse({ status: 200, description: 'EMI outstanding report generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getEMIOutstandingReport(
    @Query('fromDate') fromDate?: Date,
    @Query('toDate') toDate?: Date,
  ) {
    try {
      const data = await this.reportsService.getEMIOutstandingReport(fromDate, toDate);
      return {
        success: true,
        message: 'Report generated successfully',
        data,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to generate EMI outstanding report',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
