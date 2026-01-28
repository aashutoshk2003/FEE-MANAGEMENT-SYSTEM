import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Class } from './class.entity';
import { AcademicYear } from '../academic-year/academic-year.entity';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';

@Injectable()
export class ClassService {
  constructor(
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
  ) {}

  async create(createClassDto: CreateClassDto): Promise<Class> {
    const { name, academicYearId, capacity } = createClassDto;

    const academicYear = await this.academicYearRepository.findOne({
      where: { id: academicYearId },
    });

    if (!academicYear) {
      throw new NotFoundException('Academic year not found');
    }

    const newClass = this.classRepository.create({
      name,
      academicYear,
      capacity,
      currentStrength: 0,
    });

    return this.classRepository.save(newClass);
  }

  async findAll(): Promise<{ data: Class[]; count: number }> {
    const data = await this.classRepository.find({
      relations: ['academicYear'],
    });
    const count = data.length;
    return { data, count };
  }

  async findOne(id: string): Promise<Class> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
      relations: ['academicYear'],
    });

    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }

    return classEntity;
  }

  async update(id: string, updateClassDto: UpdateClassDto): Promise<Class> {
    const classEntity = await this.findOne(id);

    if (updateClassDto.academicYearId) {
      const academicYear = await this.academicYearRepository.findOne({
        where: { id: updateClassDto.academicYearId },
      });

      if (!academicYear) {
        throw new NotFoundException('Academic year not found');
      }

      classEntity.academicYear = academicYear;
    }

    if (updateClassDto.capacity !== undefined) {
      if (updateClassDto.capacity < classEntity.currentStrength) {
        throw new BadRequestException('Capacity cannot be less than current strength');
      }
      classEntity.capacity = updateClassDto.capacity;
    }

    if (updateClassDto.currentStrength !== undefined) {
      if (updateClassDto.currentStrength > classEntity.capacity) {
        throw new BadRequestException('Current strength cannot exceed capacity');
      }
      classEntity.currentStrength = updateClassDto.currentStrength;
    }

    if (updateClassDto.name !== undefined) {
      classEntity.name = updateClassDto.name;
    }

    if (updateClassDto.isActive !== undefined) {
      classEntity.isActive = updateClassDto.isActive;
    }

    return this.classRepository.save(classEntity);
  }

  async remove(id: string): Promise<void> {
    const classEntity = await this.findOne(id);
    await this.classRepository.remove(classEntity);
  }

  validateCapacity(classEntity: Class, newStudents: number): void {
    if (classEntity.currentStrength + newStudents > classEntity.capacity) {
      throw new BadRequestException('Adding students would exceed class capacity');
    }
  }
}
