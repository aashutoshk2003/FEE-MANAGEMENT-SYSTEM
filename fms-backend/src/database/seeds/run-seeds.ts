import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import { User } from '../../users/user.entity';
import { AcademicYear } from '../../academics/academic-year/academic-year.entity';
import { Class } from '../../academics/classes/class.entity';
import { FeeStructure } from '../../fees/fee-structure/fee-structure.entity';
import { Role } from '../../common/enums/role.enum';
import * as bcrypt from 'bcrypt';

async function runSeeds() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    console.log('🌱 Starting database seeding...');

    // Create admin user
    const userRepository = dataSource.getRepository(User);
    const existingAdmin = await userRepository.findOne({ where: { email: 'admin@fms.com' } });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = userRepository.create({
        email: 'admin@fms.com',
        password: hashedPassword,
        role: Role.ADMIN,
        name: 'System Administrator',
        isActive: true,
      });
      await userRepository.save(admin);
      console.log('✅ Admin user created');
    } else {
      console.log('ℹ️ Admin user already exists');
    }

    // Create sample academic year
    const academicYearRepository = dataSource.getRepository(AcademicYear);
    const existingYear = await academicYearRepository.findOne({ where: { name: '2024-2025' } });
    
    if (!existingYear) {
      const academicYear = academicYearRepository.create({
        name: '2024-2025',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2025-05-31'),
        isActive: true,
      });
      await academicYearRepository.save(academicYear);
      console.log('✅ Academic year 2024-2025 created');
    } else {
      console.log('ℹ️ Academic year 2024-2025 already exists');
    }

    // Create sample class
    const classRepository = dataSource.getRepository(Class);
    const existingClass = await classRepository.findOne({ where: { name: 'Class 10-A' } });
    
    if (!existingClass) {
      const academicYear = await academicYearRepository.findOne({ where: { name: '2024-2025' } });
      const newClass = classRepository.create({
        name: 'Class 10-A',
        academicYear: academicYear!,
        capacity: 40,
        currentStrength: 0,
        isActive: true,
      });
      await classRepository.save(newClass);
      console.log('✅ Class 10-A created');
    } else {
      console.log('ℹ️ Class 10-A already exists');
    }

    // Create sample fee structure
    const feeStructureRepository = dataSource.getRepository(FeeStructure);
    const existingFeeStructure = await feeStructureRepository.findOne({ 
      where: { name: 'Grade 10 Annual Fee' } 
    });
    
    if (!existingFeeStructure) {
      const academicYear = await academicYearRepository.findOne({ where: { name: '2024-2025' } });
      const classEntity = await classRepository.findOne({ where: { name: 'Class 10-A' } });
      const feeStructure = feeStructureRepository.create({
        name: 'Grade 10 Annual Fee',
        class: classEntity!,
        tuitionFee: 30000,
        labFee: 8000,
        transportFee: 4000,
        miscFee: 8000,
        isActive: true,
        isLocked: false,
      });
      await feeStructureRepository.save(feeStructure);
      console.log('✅ Fee structure for Grade 10 created');
    } else {
      console.log('ℹ️ Fee structure for Grade 10 already exists');
    }

    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    await app.close();
  }
}

runSeeds()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
