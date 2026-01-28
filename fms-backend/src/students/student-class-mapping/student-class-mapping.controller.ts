import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, BadRequestException, NotFoundException, ConflictException, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { StudentClassMappingService } from './student-class-mapping.service';
import { CreateStudentClassMappingDto } from './dto/create-student-class-mapping.dto';
import { StudentClassMapping } from './student-class-mapping.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('student-class-mappings')
@Controller('student-class-mappings')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@Roles(Role.ADMIN)
export class StudentClassMappingController {
  constructor(private readonly mappingService: StudentClassMappingService) {}

  @Post()
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new student-class mapping' })
  @ApiBody({ type: CreateStudentClassMappingDto })
  @ApiResponse({ status: 201, description: 'Student class mapped successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Related entities not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Mapping already exists' })
  async create(@Body() createMappingDto: CreateStudentClassMappingDto) {
    try {
      const mapping = await this.mappingService.create(createMappingDto);
      return {
        success: true,
        message: 'Student class mapped successfully',
        data: mapping,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(error.message);
      } else if (error instanceof ConflictException) {
        throw new ConflictException(error.message);
      } else if (error instanceof BadRequestException) {
        throw new BadRequestException(error.message);
      } else {
        throw new BadRequestException('Failed to map student to class');
      }
    }
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all student-class mappings' })
  @ApiResponse({ status: 200, description: 'Student class mappings retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async findAll(): Promise<any> {
    try {
      const mappings = await this.mappingService.findAll();
      return {
        success: true,
        message: 'Student class mappings retrieved successfully',
        data: mappings,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('student/:studentId')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Get mappings by student ID' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiResponse({ status: 200, description: 'Student mappings retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async findByStudent(@Param('studentId') studentId: string) {
    try {
      const mappings = await this.mappingService.findByStudent(studentId);
      return {
        success: true,
        message: 'Student mappings retrieved successfully',
        data: mappings,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('student/:studentId/academic-year/:academicYearId/active')
  @Roles(Role.ADMIN, Role.STAFF, Role.STUDENT)
  @ApiOperation({ summary: 'Get active mapping for student and academic year' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiParam({ name: 'academicYearId', description: 'Academic year ID' })
  @ApiResponse({ status: 200, description: 'Active mapping retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Active mapping not found' })
  async findActiveMapping(
    @Param('studentId') studentId: string,
    @Param('academicYearId') academicYearId: string,
  ) {
    try {
      const mapping = await this.mappingService.findActiveMapping(studentId, academicYearId);
      return {
        success: true,
        message: 'Active mapping retrieved successfully',
        data: mapping,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('class/:classId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get mappings by class ID' })
  @ApiParam({ name: 'classId', description: 'Class ID' })
  @ApiResponse({ status: 200, description: 'Class mappings retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Class not found' })
  async findByClass(@Param('classId') classId: string) {
    try {
      const mappings = await this.mappingService.findByClass(classId);
      return {
        success: true,
        message: 'Class mappings retrieved successfully',
        data: mappings,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('class/:classId/strength')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get current strength of a class' })
  @ApiParam({ name: 'classId', description: 'Class ID' })
  @ApiResponse({ status: 200, description: 'Class strength retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Class not found' })
  async getClassCurrentStrength(@Param('classId') classId: string) {
    try {
      const strength = await this.mappingService.getClassCurrentStrength(classId);
      return {
        success: true,
        message: 'Class strength retrieved successfully',
        data: { currentStrength: strength },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Post('class/:classId/sync-strength')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Synchronize class strength' })
  @ApiParam({ name: 'classId', description: 'Class ID' })
  @ApiResponse({ status: 200, description: 'Class strength synchronized successfully' })
  @ApiResponse({ status: 404, description: 'Class not found' })
  async syncClassStrength(@Param('classId') classId: string) {
    try {
      const updatedClass = await this.mappingService.syncClassStrength(classId);
      return {
        success: true,
        message: 'Class strength synchronized successfully',
        data: updatedClass,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}
