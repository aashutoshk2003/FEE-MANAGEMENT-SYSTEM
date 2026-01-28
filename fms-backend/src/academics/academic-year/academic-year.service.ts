import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AcademicYear } from './academic-year.entity';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { Class } from '../classes/class.entity';
import { StudentClassMapping } from '../../students/student-class-mapping/student-class-mapping.entity';
import { FeeStructure } from '../../fees/fee-structure/fee-structure.entity';

@Injectable()
export class AcademicYearService {
  constructor(
    @InjectRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(StudentClassMapping)
    private readonly studentClassMappingRepository: Repository<StudentClassMapping>,
    @InjectRepository(FeeStructure)
    private readonly feeStructureRepository: Repository<FeeStructure>,
  ) {}

  async create(createAcademicYearDto: CreateAcademicYearDto): Promise<AcademicYear> {
    const { name, startDate, endDate } = createAcademicYearDto;

    // Check if name already exists
    const existingByName = await this.academicYearRepository.findOne({
      where: { name },
    });
    if (existingByName) {
      throw new ConflictException('Academic year with this name already exists');
    }

    // Validate date logic
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) {
      throw new ConflictException('End date must be after start date');
    }

    const academicYear = this.academicYearRepository.create({
      name,
      startDate: start,
      endDate: end,
      isActive: false,
    });

    const savedAcademicYear = await this.academicYearRepository.save(academicYear);
    
    // If this is the first academic year, activate it
    const allAcademicYears = await this.academicYearRepository.find();
    if (allAcademicYears.length === 1) {
      savedAcademicYear.isActive = true;
      return this.academicYearRepository.save(savedAcademicYear);
    }

    return savedAcademicYear;
  }

  async findAll(): Promise<{ data: AcademicYear[]; count: number }> {
    const data = await this.academicYearRepository.find();
    const count = data.length;
    return { data, count };
  }

  async findOne(id: string): Promise<AcademicYear> {
    const academicYear = await this.academicYearRepository.findOne({
      where: { id },
    });
    if (!academicYear) {
      throw new NotFoundException('Academic year not found');
    }
    return academicYear;
  }

  async update(id: string, updateAcademicYearDto: UpdateAcademicYearDto): Promise<AcademicYear> {
    const academicYear = await this.findOne(id);

    const { name, startDate, endDate, isActive } = updateAcademicYearDto;

    // Check if name already exists (and it's not the current one)
    if (name && name !== academicYear.name) {
      const existingByName = await this.academicYearRepository.findOne({
        where: { name },
      });
      if (existingByName) {
        throw new ConflictException('Academic year with this name already exists');
      }
    }

    // Validate date logic if both dates are provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end <= start) {
        throw new ConflictException('End date must be after start date');
      }
    } else if (startDate && academicYear.endDate) {
      const start = new Date(startDate);
      if (academicYear.endDate <= start) {
        throw new ConflictException('End date must be after start date');
      }
    } else if (endDate && academicYear.startDate) {
      const end = new Date(endDate);
      if (end <= academicYear.startDate) {
        throw new ConflictException('End date must be after start date');
      }
    }

    // Handle activation logic
    if (isActive === true) {
      await this.deactivateAllOtherYears(id);
    }

    Object.assign(academicYear, updateAcademicYearDto);
    if (startDate) {
      academicYear.startDate = new Date(startDate);
    }
    if (endDate) {
      academicYear.endDate = new Date(endDate);
    }

    return this.academicYearRepository.save(academicYear);
  }

  async remove(id: string): Promise<{ success: boolean; message: string }> {
    const academicYear = await this.findOne(id);

    // Check if academic year is referenced by other entities
    const hasLinkedData = await this.checkLinkedData(id);
    if (hasLinkedData) {
      throw new BadRequestException('Cannot delete academic year: It is referenced by classes, students, or fee structures');
    }

    await this.academicYearRepository.remove(academicYear);
    return { success: true, message: 'Academic year deleted successfully' };
  }

  private async deactivateAllOtherYears(excludeId: string): Promise<void> {
    await this.academicYearRepository
      .createQueryBuilder()
      .update(AcademicYear)
      .set({ isActive: false })
      .where('id != :excludeId', { excludeId })
      .execute();
  }

  private async checkLinkedData(academicYearId: string): Promise<boolean> {
    // Check if any classes reference this academic year
    const classCount = await this.classRepository.count({
      where: { academicYear: { id: academicYearId } }
    });
    
    if (classCount > 0) return true;

    // Check if any student class mappings reference this academic year
    const studentMappingCount = await this.studentClassMappingRepository.count({
      where: { academicYear: { id: academicYearId } }
    });
    
    if (studentMappingCount > 0) return true;

    // Check if any fee structures reference this academic year (through classes)
    const feeStructureCount = await this.feeStructureRepository
      .createQueryBuilder('feeStructure')
      .leftJoin('feeStructure.class', 'class')
      .leftJoin('class.academicYear', 'academicYear')
      .where('academicYear.id = :academicYearId', { academicYearId })
      .getCount();
    
    if (feeStructureCount > 0) return true;

    return false;
  }
}
