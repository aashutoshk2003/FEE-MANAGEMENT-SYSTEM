import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AcademicYearService } from './academic-year.service';
import { AcademicYear } from './academic-year.entity';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';

describe('AcademicYearService', () => {
  let service: AcademicYearService;
  let repository: Repository<AcademicYear>;

  const mockAcademicYear: AcademicYear = {
    id: 'test-id',
    name: '2024-2025',
    startDate: new Date('2024-06-01'),
    endDate: new Date('2025-05-31'),
    isActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AcademicYearService,
        {
          provide: getRepositoryToken(AcademicYear),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AcademicYearService>(AcademicYearService);
    repository = module.get<Repository<AcademicYear>>(getRepositoryToken(AcademicYear));
  });

  describe('Academic Year Activation Test', () => {
    it('should activate one academic year and deactivate others', async () => {
      // Create multiple academic years
      const academicYears = [
        { ...mockAcademicYear, id: 'id1', name: '2022-2023', isActive: true },
        { ...mockAcademicYear, id: 'id2', name: '2023-2024', isActive: false },
        { ...mockAcademicYear, id: 'id3', name: '2024-2025', isActive: false },
      ];

      // Mock repository responses
      mockRepository.findOne.mockResolvedValue(academicYears[2]); // Find the one to update
      mockRepository.save.mockResolvedValue({ ...academicYears[2], isActive: true });
      
      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({}),
      };
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      // Activate the 2024-2025 academic year
      const updateDto: UpdateAcademicYearDto = { isActive: true };
      const result = await service.update('id3', updateDto);

      // Verify the academic year was activated
      expect(result.isActive).toBe(true);
      
      // Verify deactivateAllOtherYears was called
      expect(mockRepository.createQueryBuilder).toHaveBeenCalled();
      expect(mockQueryBuilder.set).toHaveBeenCalledWith({ isActive: false });
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('id != :excludeId', { excludeId: 'id3' });
      expect(mockQueryBuilder.execute).toHaveBeenCalled();
    });

    it('should automatically activate the first academic year created', async () => {
      const createDto: CreateAcademicYearDto = {
        name: '2024-2025',
        startDate: '2024-06-01',
        endDate: '2025-05-31',
      };

      mockRepository.findOne.mockResolvedValue(null); // No existing academic year
      mockRepository.create.mockReturnValue({ ...mockAcademicYear, isActive: false });
      mockRepository.save.mockResolvedValueOnce({ ...mockAcademicYear, isActive: false });
      mockRepository.find.mockResolvedValue([{ ...mockAcademicYear, isActive: false }]); // Only one academic year
      mockRepository.save.mockResolvedValueOnce({ ...mockAcademicYear, isActive: true }); // Activated

      const result = await service.create(createDto);

      expect(result.isActive).toBe(true);
      expect(mockRepository.save).toHaveBeenCalledTimes(2); // Once for creation, once for activation
    });
  });
});
