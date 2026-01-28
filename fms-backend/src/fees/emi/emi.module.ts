import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EMIService } from './emi.service';
import { EMIController } from './emi.controller';
import { EMISchedule } from './emi-schedule.entity';
import { FeeStructureModule } from '../fee-structure/fee-structure.module';

@Module({
  imports: [TypeOrmModule.forFeature([EMISchedule]), FeeStructureModule],
  controllers: [EMIController],
  providers: [EMIService],
  exports: [EMIService],
})
export class EMIModule {}
