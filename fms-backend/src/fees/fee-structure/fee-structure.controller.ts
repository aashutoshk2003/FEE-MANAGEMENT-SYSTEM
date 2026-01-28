import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { FeeStructureService } from './fee-structure.service';
import { CreateFeeStructureDto } from './dto/create-fee-structure.dto';
import { UpdateFeeStructureDto } from './dto/update-fee-structure.dto';
import { ToggleActiveDto } from './dto/toggle-active.dto';
import { ToggleLockDto } from './dto/toggle-lock.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { BaseController } from '../../common/base/base.controller';
import { EntityUtils } from '../../common/utils/entity.utils';
import { RESPONSE_MESSAGES } from '../../common/constants/response-messages.constants';

@ApiTags('fee-structures')
@Controller('fee-structures')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@Roles(Role.ADMIN)
export class FeeStructureController extends BaseController {
  constructor(private readonly feeStructureService: FeeStructureService) {
    super();
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new fee structure' })
  @ApiBody({ type: CreateFeeStructureDto })
  @ApiResponse({ status: 201, description: 'Fee structure created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Related entities not found' })
  async create(@Body() createFeeStructureDto: CreateFeeStructureDto) {
    return this.handleOperation(
      () => this.feeStructureService.create(createFeeStructureDto),
      RESPONSE_MESSAGES.CREATE_SUCCESS('Fee structure')
    );
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all fee structures' })
  @ApiResponse({ status: 200, description: 'Fee structures retrieved successfully' })
  async findAll(): Promise<any> {
    return this.handleOperation(
      () => this.feeStructureService.findAll(),
      RESPONSE_MESSAGES.RETRIEVE_ALL_SUCCESS('Fee structures')
    );
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get fee structure by ID' })
  @ApiParam({ name: 'id', description: 'Fee structure ID' })
  @ApiResponse({ status: 200, description: 'Fee structure retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Fee structure not found' })
  async findOne(@Param('id') id: string) {
    return this.handleOperation(
      () => this.feeStructureService.findOne(id),
      RESPONSE_MESSAGES.RETRIEVE_SUCCESS('Fee structure')
    );
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update fee structure by ID' })
  @ApiParam({ name: 'id', description: 'Fee structure ID' })
  @ApiBody({ type: UpdateFeeStructureDto })
  @ApiResponse({ status: 200, description: 'Fee structure updated successfully' })
  @ApiResponse({ status: 404, description: 'Fee structure not found' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data' })
  async update(@Param('id') id: string, @Body() updateFeeStructureDto: UpdateFeeStructureDto) {
    return this.handleOperation(
      () => this.feeStructureService.update(id, updateFeeStructureDto),
      RESPONSE_MESSAGES.UPDATE_SUCCESS('Fee structure')
    );
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete fee structure by ID' })
  @ApiParam({ name: 'id', description: 'Fee structure ID' })
  @ApiResponse({ status: 200, description: 'Fee structure deleted successfully' })
  @ApiResponse({ status: 404, description: 'Fee structure not found' })
  async remove(@Param('id') id: string) {
    return this.handleDelete(
      () => this.feeStructureService.remove(id),
      RESPONSE_MESSAGES.DELETE_SUCCESS('Fee structure')
    );
  }

  @Get('class/:classId')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get fee structures by class ID' })
  @ApiParam({ name: 'classId', description: 'Class ID' })
  @ApiResponse({ status: 200, description: 'Fee structures retrieved successfully' })
  async findByClass(@Param('classId') classId: string) {
    return this.handleOperation(
      () => this.feeStructureService.findByClassId(classId),
      RESPONSE_MESSAGES.RETRIEVE_ALL_SUCCESS('Fee structures')
    );
  }

  @Patch(':id/toggle-active')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle fee structure active status' })
  @ApiParam({ name: 'id', description: 'Fee structure ID' })
  @ApiBody({ type: ToggleActiveDto })
  @ApiResponse({ status: 200, description: 'Fee structure status updated successfully' })
  @ApiResponse({ status: 404, description: 'Fee structure not found' })
  async toggleActive(@Param('id') id: string, @Body() toggleActiveDto: ToggleActiveDto) {
    return this.handleOperation(
      async () => {
        const feeStructure = await this.feeStructureService.toggleActive(id);
        return {
          ...feeStructure,
          statusMessage: RESPONSE_MESSAGES.TOGGLE_ACTIVE_SUCCESS('Fee structure', feeStructure.isActive)
        };
      },
      RESPONSE_MESSAGES.UPDATE_SUCCESS('Fee structure status')
    );
  }

  @Post(':id/lock')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Lock fee structure' })
  @ApiParam({ name: 'id', description: 'Fee structure ID' })
  @ApiResponse({ status: 200, description: 'Fee structure locked successfully' })
  @ApiResponse({ status: 404, description: 'Fee structure not found' })
  async lockFeeStructure(@Param('id') id: string) {
    return this.handleOperation(
      () => this.feeStructureService.lockFeeStructure(id),
      RESPONSE_MESSAGES.TOGGLE_LOCK_SUCCESS('Fee structure', true)
    );
  }

  @Patch(':id/toggle-lock')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle fee structure lock status' })
  @ApiParam({ name: 'id', description: 'Fee structure ID' })
  @ApiBody({ type: ToggleLockDto })
  @ApiResponse({ status: 200, description: 'Fee structure lock status updated successfully' })
  @ApiResponse({ status: 404, description: 'Fee structure not found' })
  async toggleLock(@Param('id') id: string, @Body() toggleLockDto: ToggleLockDto) {
    return this.handleOperation(
      async () => {
        const feeStructure = await this.feeStructureService.toggleLock(id);
        return {
          ...feeStructure,
          statusMessage: RESPONSE_MESSAGES.TOGGLE_LOCK_SUCCESS('Fee structure', feeStructure.isLocked)
        };
      },
      RESPONSE_MESSAGES.UPDATE_SUCCESS('Fee structure lock status')
    );
  }
}
