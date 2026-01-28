import { Injectable, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StudentClassMapping } from './student-class-mapping.entity';
import { CreateStudentClassMappingDto } from './dto/create-student-class-mapping.dto';
import { StudentClassMappingResponseDto } from './dto/student-class-mapping-response.dto';
import { Student } from '../student.entity';
import { Class } from '../../academics/classes/class.entity';
import { AcademicYear } from '../../academics/academic-year/academic-year.entity';

@Injectable()
export class StudentClassMappingService {
  constructor(
    @InjectRepository(StudentClassMapping)
    private readonly mappingRepository: Repository<StudentClassMapping>,
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    private readonly dataSource: DataSource,
  ) {}

  private transformToDto(mapping: StudentClassMapping): StudentClassMappingResponseDto {
    return {
      id: mapping.id,
      studentId: mapping.studentId,
      isActive: mapping.isActive,
      assignedAt: mapping.assignedAt,
      unassignedAt: mapping.unassignedAt,
      student: {
        id: mapping.student.id,
        studentId: mapping.student.studentId,
        firstName: mapping.student.firstName,
        lastName: mapping.student.lastName,
        dateOfBirth: mapping.student.dateOfBirth,
        gender: mapping.student.gender,
        guardianName: mapping.student.guardianName,
        guardianPhone: mapping.student.guardianPhone,
        guardianEmail: mapping.student.guardianEmail,
        status: mapping.student.status,
        createdAt: mapping.student.createdAt,
        updatedAt: mapping.student.updatedAt,
      },
      class: {
        id: mapping.class.id,
        name: mapping.class.name,
        capacity: mapping.class.capacity,
        currentStrength: mapping.class.currentStrength,
        isActive: mapping.class.isActive,
        createdAt: mapping.class.createdAt,
        updatedAt: mapping.class.updatedAt,
      },
      academicYear: {
        id: mapping.academicYear.id,
        name: mapping.academicYear.name,
        startDate: mapping.academicYear.startDate,
        endDate: mapping.academicYear.endDate,
        isActive: mapping.academicYear.isActive,
        createdAt: mapping.academicYear.createdAt,
        updatedAt: mapping.academicYear.updatedAt,
      },
    };
  }

  async create(createMappingDto: CreateStudentClassMappingDto): Promise<StudentClassMappingResponseDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { studentId, classId, academicYearId } = createMappingDto;

      const student = await queryRunner.manager.findOne(Student, { where: { id: studentId } });
      if (!student) {
        throw new NotFoundException(`Student with ID ${studentId} not found`);
      }

      const classEntity = await queryRunner.manager.findOne(Class, { where: { id: classId } });
      if (!classEntity) {
        throw new NotFoundException(`Class with ID ${classId} not found`);
      }

      const academicYear = await queryRunner.manager.findOne(AcademicYear, { where: { id: academicYearId } });
      if (!academicYear) {
        throw new NotFoundException(`AcademicYear with ID ${academicYearId} not found`);
      }

      if (classEntity.currentStrength >= classEntity.capacity) {
        throw new BadRequestException(`Class ${classEntity.name} has reached maximum capacity`);
      }

      const existingMapping = await queryRunner.manager.findOne(StudentClassMapping, {
        where: {
          student: { id: studentId },
          class: { id: classId },
          academicYear: { id: academicYearId },
        },
      });

      if (existingMapping) {
        throw new ConflictException('Student is already mapped to this class for the same academic year');
      }

      const activeMapping = await queryRunner.manager.findOne(StudentClassMapping, {
        where: {
          student: { id: studentId },
          academicYear: { id: academicYearId },
          isActive: true,
        },
      });

      if (activeMapping) {
        activeMapping.isActive = false;
        activeMapping.unassignedAt = new Date();
        await queryRunner.manager.save(activeMapping);
      }

      const newMapping = queryRunner.manager.create(StudentClassMapping, {
        student,
        studentId,
        class: classEntity,
        classId,
        academicYear,
        academicYearId,
        isActive: true,
      });

      const savedMapping = await queryRunner.manager.save(newMapping);

      // Update class capacity
      classEntity.currentStrength += 1;
      await queryRunner.manager.save(classEntity);

      // Update student's current class
      student.class = classEntity;
      student.classId = classId;
      await queryRunner.manager.save(student);

      await queryRunner.commitTransaction();

      // Return mapping with all relations to show updated data
      const result = await this.mappingRepository.findOne({
        where: { id: savedMapping.id },
        relations: ['student', 'class', 'academicYear'],
      });

      if (!result) {
        throw new Error('Failed to retrieve created mapping');
      }

      return this.transformToDto(result);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findByStudent(studentId: string): Promise<StudentClassMappingResponseDto[]> {
    const mappings = await this.mappingRepository.find({
      where: { student: { id: studentId } },
      relations: ['student', 'class', 'academicYear'],
      order: { assignedAt: 'DESC' },
    });
    return mappings.map(mapping => this.transformToDto(mapping));
  }

  async findActiveMapping(studentId: string, academicYearId: string): Promise<StudentClassMappingResponseDto | null> {
    const mapping = await this.mappingRepository.findOne({
      where: {
        student: { id: studentId },
        academicYear: { id: academicYearId },
        isActive: true,
      },
      relations: ['student', 'class', 'academicYear'],
    });
    return mapping ? this.transformToDto(mapping) : null;
  }

  async findAll(): Promise<StudentClassMappingResponseDto[]> {
    const mappings = await this.mappingRepository.find({
      relations: ['student', 'class', 'academicYear'],
      order: { assignedAt: 'DESC' },
    });
    return mappings.map(mapping => this.transformToDto(mapping));
  }

  async findByClass(classId: string): Promise<StudentClassMappingResponseDto[]> {
    const mappings = await this.mappingRepository.find({
      where: { class: { id: classId } },
      relations: ['student', 'class', 'academicYear'],
      order: { assignedAt: 'DESC' },
    });
    return mappings.map(mapping => this.transformToDto(mapping));
  }

  async getClassCurrentStrength(classId: string): Promise<number> {
    const activeMappingsCount = await this.mappingRepository.count({
      where: {
        class: { id: classId },
        isActive: true,
      },
    });
    return activeMappingsCount;
  }

  async syncClassStrength(classId: string): Promise<Class> {
    const actualStrength = await this.getClassCurrentStrength(classId);
    const classEntity = await this.classRepository.findOne({ where: { id: classId } });
    if (classEntity) {
      classEntity.currentStrength = actualStrength;
      return this.classRepository.save(classEntity);
    }
    throw new NotFoundException(`Class with ID ${classId} not found`);
  }
}
