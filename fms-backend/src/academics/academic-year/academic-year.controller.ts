import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Logger,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { AcademicYearService } from './academic-year.service';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { AcademicYear } from './academic-year.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('academic-years')
@Controller('academic-years')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@Roles(Role.ADMIN)
export class AcademicYearController {
  constructor(private readonly academicYearService: AcademicYearService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new academic year' })
  @ApiBody({ type: CreateAcademicYearDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Academic year created successfully',
    type: AcademicYear
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Bad Request - Invalid input data' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Conflict - Academic year already exists' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async create(@Body() createAcademicYearDto: CreateAcademicYearDto) {
    try {
      const data = await this.academicYearService.create(createAcademicYearDto);
      return {
        success: true,
        message: 'Academic year created successfully',
        data,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create academic year');
    }
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all academic years' })
  @ApiResponse({ 
    status: 200, 
    description: 'Academic years retrieved successfully',
    type: [AcademicYear]
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  @ApiResponse({ 
    status: 403, 
    description: 'Forbidden - Admin access required' 
  })
  async findAll(): Promise<any> {
    try {
      const result = await this.academicYearService.findAll();
      return {
        success: true,
        message: 'Academic years retrieved successfully',
        count: result.count,
        data: result.data,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve academic years');
    }
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get academic year by ID' })
  @ApiParam({ 
    name: 'id', 
    description: 'Academic year ID',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Academic year retrieved successfully',
    type: AcademicYear
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Academic year not found' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async findOne(@Param('id') id: string) {
    try {
      const data = await this.academicYearService.findOne(id);
      return {
        success: true,
        message: 'Academic year retrieved successfully',
        data,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to retrieve academic year');
    }
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update academic year' })
  @ApiParam({ 
    name: 'id', 
    description: 'Academic year ID',
    type: 'string'
  })
  @ApiBody({ type: UpdateAcademicYearDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Academic year updated successfully',
    type: AcademicYear
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Academic year not found' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Conflict - Academic year already exists' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Bad Request - Invalid input data' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async update(
    @Param('id') id: string,
    @Body() updateAcademicYearDto: UpdateAcademicYearDto,
  ) {
    try {
      const data = await this.academicYearService.update(id, updateAcademicYearDto);
      return {
        success: true,
        message: 'Academic year updated successfully',
        data,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update academic year');
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete academic year' })
  @ApiParam({ 
    name: 'id', 
    description: 'Academic year ID',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Academic year deleted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Academic year deleted successfully' }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Academic year not found' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Bad Request - Academic year has associated classes' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async remove(@Param('id') id: string) {
    try {
      const result = await this.academicYearService.remove(id);
      return result;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete academic year');
    }
  }
}
