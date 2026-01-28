import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { FeeStructure } from './fee-structure.entity';
import { CreateFeeStructureDto } from './dto/create-fee-structure.dto';
import { UpdateFeeStructureDto } from './dto/update-fee-structure.dto';
import { Class } from '../../academics/classes/class.entity';

@Injectable()
export class FeeStructureService {
  constructor(
    @InjectRepository(FeeStructure)
    private readonly feeStructureRepository: Repository<FeeStructure>,
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
  ) {}

  async create(createFeeStructureDto: CreateFeeStructureDto): Promise<FeeStructure> {
    const classEntity = await this.classRepository.findOne({
      where: { id: createFeeStructureDto.classId },
    });

    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }

    const existingActiveFeeStructure = await this.feeStructureRepository.findOne({
      where: { class: { id: createFeeStructureDto.classId }, isActive: true },
    });

    if (existingActiveFeeStructure) {
      throw new BadRequestException('An active fee structure already exists for this class');
    }

    const feeStructure = this.feeStructureRepository.create({
      ...createFeeStructureDto,
      class: classEntity,
    });

    return await this.feeStructureRepository.save(feeStructure);
  }

  async findAll(): Promise<FeeStructure[]> {
    return await this.feeStructureRepository.find({
      relations: ['class'],
    });
  }

  async findOne(id: string): Promise<FeeStructure> {
    const feeStructure = await this.feeStructureRepository.findOne({
      where: { id },
      relations: ['class'],
    });

    if (!feeStructure) {
      throw new NotFoundException('Fee structure not found');
    }

    return feeStructure;
  }

  async update(id: string, updateFeeStructureDto: UpdateFeeStructureDto): Promise<FeeStructure> {
    const feeStructure = await this.findOne(id);

    if (feeStructure.isLocked) {
      throw new BadRequestException('Fee structure is locked due to existing payments');
    }

    if (updateFeeStructureDto.classId) {
      const classEntity = await this.classRepository.findOne({
        where: { id: updateFeeStructureDto.classId },
      });

      if (!classEntity) {
        throw new NotFoundException('Class not found');
      }

      const existingActiveFeeStructure = await this.feeStructureRepository.findOne({
        where: { 
          class: { id: updateFeeStructureDto.classId }, 
          isActive: true,
          id: Not(id),
        },
      });

      if (existingActiveFeeStructure) {
        throw new BadRequestException('An active fee structure already exists for this class');
      }

      feeStructure.class = classEntity;
    }

    Object.assign(feeStructure, updateFeeStructureDto);

    return await this.feeStructureRepository.save(feeStructure);
  }

  async remove(id: string): Promise<void> {
    const result = await this.feeStructureRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Fee structure with ID ${id} not found`);
    }
  }

  async findByClassId(classId: string): Promise<FeeStructure[]> {
    return this.feeStructureRepository.find({
      where: { class: { id: classId } },
      relations: ['class'],
    });
  }

  async toggleActive(id: string): Promise<FeeStructure> {
    // Find the fee structure with all relations needed for calculation
    const feeStructure = await this.feeStructureRepository.findOne({ 
      where: { id },
      relations: ['class']
    });
    
    if (!feeStructure) {
      throw new NotFoundException(`Fee structure with ID ${id} not found`);
    }
    
    // Toggle the active status
    feeStructure.isActive = !feeStructure.isActive;
    
    // Ensure all fee values are numbers
    const feeValues = [
      feeStructure.tuitionFee || 0,
      feeStructure.labFee || 0,
      feeStructure.transportFee || 0,
      feeStructure.miscFee || 0
    ];
    
    // Calculate total fee as a number
    feeStructure.totalFee = feeValues.reduce((sum, fee) => {
      // Convert to number if it's a string
      const numFee = typeof fee === 'string' ? parseFloat(fee) : fee;
      return sum + (isNaN(numFee) ? 0 : numFee);
    }, 0);
    
    // Save the updated fee structure
    return this.feeStructureRepository.save(feeStructure);
  }

  async simulatePaymentExists(feeStructureId: string): Promise<boolean> {
    return Math.random() > 0.5;
  }

  async lockFeeStructure(feeStructureId: string): Promise<FeeStructure> {
    const feeStructure = await this.findOne(feeStructureId);
    
    const hasPayments = await this.simulatePaymentExists(feeStructureId);
    
    if (hasPayments) {
      feeStructure.isLocked = true;
      return await this.feeStructureRepository.save(feeStructure);
    }

    throw new BadRequestException('No payments found for this fee structure');
  }

  async toggleLock(id: string): Promise<FeeStructure> {
    const feeStructure = await this.feeStructureRepository.findOne({ 
      where: { id },
      relations: ['class']
    });
    
    if (!feeStructure) {
      throw new NotFoundException(`Fee structure with ID ${id} not found`);
    }
    
    // Toggle the lock status
    feeStructure.isLocked = !feeStructure.isLocked;
    
    // Save the updated fee structure
    return this.feeStructureRepository.save(feeStructure);
  }
}
