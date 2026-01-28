import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeeStructureService } from './fee-structure.service';
import { FeeStructureController } from './fee-structure.controller';
import { FeeStructure } from './fee-structure.entity';
import { Class } from '../../academics/classes/class.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([FeeStructure, Class]),
  ],
  controllers: [FeeStructureController],
  providers: [FeeStructureService],
  exports: [FeeStructureService],
})
export class FeeStructureModule {}
