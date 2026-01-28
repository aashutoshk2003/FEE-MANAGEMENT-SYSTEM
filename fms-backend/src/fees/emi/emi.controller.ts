import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  HttpException,
  HttpStatus,
  Logger,
  UsePipes,
  ValidationPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiQuery } from '@nestjs/swagger';
import { EMIService } from './emi.service';
import { EMISchedule } from './emi-schedule.entity';
import { EMIPlan } from './enums/emi-plan.enum';
import { Student } from '../../students/student.entity';
import { Class } from '../../academics/classes/class.entity';
import { AcademicYear } from '../../academics/academic-year/academic-year.entity';
import { FeeStructure } from '../fee-structure/fee-structure.entity';
import { FeeStructureService } from '../fee-structure/fee-structure.service';
import { IsString, IsNumber, IsEnum, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { BaseController } from '../../common/base/base.controller';
import { FeeStructureValidator } from '../../common/validators/fee-structure.validator';
import { EMIMapper } from '../../common/mappers/emi.mapper';
import { EntityUtils } from '../../common/utils/entity.utils';
import { RESPONSE_MESSAGES } from '../../common/constants/response-messages.constants';

class GenerateEMIDto {
  @IsString({ message: 'Student ID is required' })
  studentId: string;

  @IsString({ message: 'Class ID is required' })
  classId: string;

  @IsString({ message: 'Academic year ID is required' })
  academicYearId: string;

  @IsString({ message: 'Fee structure ID is required' })
  feeStructureId: string;

  @IsEnum(EMIPlan, { 
    message: `emiPlan must be one of: ${Object.values(EMIPlan).join(', ')}`
  })
  emiPlan: EMIPlan;

  @IsDate({ message: 'Assignment date must be a valid date' })
  @Type(() => Date)
  assignmentDate: Date;
}

class UpdatePaymentDto {
  @IsNumber()
  paidAmount: number;
}

@ApiTags('emi')
@Controller('fees/emi')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class EMIController extends BaseController {
  constructor(
    private readonly emiService: EMIService,
    private readonly feeStructureService: FeeStructureService,
  ) {
    super();
  }

  @Post('regenerate')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Regenerate EMI schedule for a student' })
  @ApiBody({ type: GenerateEMIDto })
  @ApiResponse({ status: 200, description: 'EMI schedule regenerated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Related entities not found' })
  async regenerateEMI(@Body() generateEMIDto: GenerateEMIDto) {
    return this.handleOperation(
      async () => {
        FeeStructureValidator.validateRequiredFields(
          generateEMIDto.studentId,
          generateEMIDto.classId,
          generateEMIDto.academicYearId,
          generateEMIDto.feeStructureId
        );

        const student = EntityUtils.createEntityReference<Student>(generateEMIDto.studentId);
        const classEntity = EntityUtils.createEntityReference<Class>(generateEMIDto.classId);
        const academicYear = EntityUtils.createEntityReference<AcademicYear>(generateEMIDto.academicYearId);
        
        const feeStructure = FeeStructureValidator.validateFeeStructure(
          await this.feeStructureService.findOne(generateEMIDto.feeStructureId)
        );

        await this.emiService.deleteByStudentAndFeeStructure(
          generateEMIDto.studentId,
          generateEMIDto.academicYearId,
          generateEMIDto.feeStructureId,
        );

        return await this.emiService.generateEMISchedule(
          student,
          classEntity,
          academicYear,
          feeStructure,
          generateEMIDto.emiPlan,
          new Date(generateEMIDto.assignmentDate),
        );
      },
      RESPONSE_MESSAGES.GENERATE_SUCCESS('EMI schedule regenerated')
    );
  }

  @Post('generate')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Generate EMI schedule for a student' })
  @ApiBody({ type: GenerateEMIDto })
  @ApiResponse({ status: 200, description: 'EMI schedule generated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Related entities not found' })
  async generateEMI(@Body() generateEMIDto: GenerateEMIDto) {
    return this.handleOperation(
      async () => {
        FeeStructureValidator.validateRequiredFields(
          generateEMIDto.studentId,
          generateEMIDto.classId,
          generateEMIDto.academicYearId,
          generateEMIDto.feeStructureId
        );

        const student = EntityUtils.createEntityReference<Student>(generateEMIDto.studentId);
        const classEntity = EntityUtils.createEntityReference<Class>(generateEMIDto.classId);
        const academicYear = EntityUtils.createEntityReference<AcademicYear>(generateEMIDto.academicYearId);
        
        const feeStructure = FeeStructureValidator.validateFeeStructure(
          await this.feeStructureService.findOne(generateEMIDto.feeStructureId)
        );

        return await this.emiService.generateEMISchedule(
          student,
          classEntity,
          academicYear,
          feeStructure,
          generateEMIDto.emiPlan,
          new Date(generateEMIDto.assignmentDate),
        );
      },
      RESPONSE_MESSAGES.GENERATE_SUCCESS('EMI schedule')
    );
  }

  @Get('student/:studentId')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Get EMI schedules for a student' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiQuery({ name: 'academicYearId', required: false, description: 'Academic year ID filter' })
  @ApiResponse({ status: 200, description: 'Student EMI schedules retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async getStudentEMI(
    @Param('studentId') studentId: string,
    @Query('academicYearId') academicYearId?: string,
  ) {
    return this.handleOperation(
      async () => {
        const schedules = await this.emiService.findByStudent(studentId, academicYearId);
        return schedules.map(schedule => EMIMapper.mapScheduleToDto(schedule));
      },
      RESPONSE_MESSAGES.RETRIEVE_ALL_SUCCESS('Student EMI schedules')
    );
  }

  @Get('class/:classId/academic-year/:academicYearId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get EMI schedules for a class and academic year' })
  @ApiParam({ name: 'classId', description: 'Class ID' })
  @ApiParam({ name: 'academicYearId', description: 'Academic year ID' })
  @ApiResponse({ status: 200, description: 'Class EMI schedules retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Class or academic year not found' })
  async getClassEMI(
    @Param('classId') classId: string,
    @Param('academicYearId') academicYearId: string,
  ) {
    return this.handleOperation(
      async () => {
        const schedules = await this.emiService.findByClassAndAcademicYear(
          classId,
          academicYearId,
        );
        return schedules.map(schedule => EMIMapper.mapScheduleToDto(schedule));
      },
      RESPONSE_MESSAGES.RETRIEVE_ALL_SUCCESS('Class EMI schedules')
    );
  }

  @Put(':scheduleId/payment')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update payment status for EMI schedule' })
  @ApiParam({ name: 'scheduleId', description: 'EMI schedule ID' })
  @ApiBody({ type: UpdatePaymentDto })
  @ApiResponse({ status: 200, description: 'Payment status updated successfully' })
  @ApiResponse({ status: 404, description: 'EMI schedule not found' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid payment amount' })
  async updatePayment(
    @Param('scheduleId') scheduleId: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
  ) {
    return this.handleOperation(
      async () => {
        const schedule = await this.emiService.updatePaymentStatus(
          scheduleId,
          updatePaymentDto.paidAmount,
        );
        return EMIMapper.mapScheduleToDto(schedule);
      },
      RESPONSE_MESSAGES.PAYMENT_UPDATE_SUCCESS
    );
  }

  @Get('student/:studentId/summary/:academicYearId')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Get student EMI summary for academic year' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiParam({ name: 'academicYearId', description: 'Academic year ID' })
  @ApiResponse({ status: 200, description: 'Student EMI summary retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Student or academic year not found' })
  async getStudentEMISummary(
    @Param('studentId') studentId: string,
    @Param('academicYearId') academicYearId: string,
  ) {
    return this.handleOperation(
      () => this.emiService.getScheduleSummary(
        studentId,
        academicYearId,
      ),
      RESPONSE_MESSAGES.RETRIEVE_SUCCESS('Student EMI summary')
    );
  }
}
