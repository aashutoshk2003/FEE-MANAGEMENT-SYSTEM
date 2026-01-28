import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Student, StudentStatus } from './student.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { Class } from '../academics/classes/class.entity';
import { StudentClassMapping } from './student-class-mapping/student-class-mapping.entity';

@Injectable()
export class StudentService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    private readonly dataSource: DataSource,
  ) {}

  async generateStudentId(): Promise<string> {
    const year = new Date().getFullYear();
    const lastStudent = await this.studentRepository
      .createQueryBuilder('student')
      .where('student.studentId LIKE :prefix', { prefix: `STU-${year}%` })
      .orderBy('student.studentId', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastStudent) {
      const lastSequence = parseInt(lastStudent.studentId.split('-')[2]);
      sequence = lastSequence + 1;
    }

    return `STU-${year}-${sequence.toString().padStart(4, '0')}`;
  }

  async create(createStudentDto: CreateStudentDto): Promise<Student> {
    const existingStudent = await this.studentRepository.findOne({
      where: { studentId: createStudentDto.firstName },
    });

    if (existingStudent) {
      throw new ConflictException('Student already exists');
    }

    const studentId = await this.generateStudentId();

    const student = this.studentRepository.create({
      ...createStudentDto,
      studentId,
    });

    return this.studentRepository.save(student);
  }

  async findAll(): Promise<{ data: Student[]; count: number }> {
    const data = await this.studentRepository.find({ relations: ['class'] });
    const count = data.length;
    return { data, count };
  }

  async findOne(id: string): Promise<Student> {
    const student = await this.studentRepository.findOne({
      where: { id },
      relations: ['class'],
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student> {
    const student = await this.studentRepository.findOne({
      where: { id },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Only update fields that are provided (not undefined)
    Object.keys(updateStudentDto).forEach(key => {
      if (updateStudentDto[key] !== undefined) {
        student[key] = updateStudentDto[key];
      }
    });

    return this.studentRepository.save(student);
  }

  async remove(id: string): Promise<void> {
    return await this.dataSource.transaction(async (manager) => {
      const student = await manager.findOne(Student, {
        where: { id },
        relations: ['class'],
      });

      if (!student) {
        throw new NotFoundException('Student not found');
      }

      // Get all student class mappings before deleting
      const mappings = await manager.find(StudentClassMapping, {
        where: { studentId: id },
        relations: ['class'],
      });

      // Update class capacities for all mapped classes
      for (const mapping of mappings) {
        if (mapping.class) {
          const classEntity = await manager.findOne(Class, {
            where: { id: mapping.class.id },
          });
          if (classEntity && classEntity.currentStrength > 0) {
            classEntity.currentStrength -= 1;
            await manager.save(classEntity);
          }
        }
      }

      // Delete all student class mappings
      await manager.delete(StudentClassMapping, { studentId: id });

      // Then delete the student
      await manager.remove(student);
    });
  }

  async validateStudentForPayment(studentId: string): Promise<void> {
    const student = await this.studentRepository.findOne({
      where: { id: studentId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    if (student.status === StudentStatus.INACTIVE) {
      throw new BadRequestException('Cannot process payments for inactive students');
    }
  }
}
