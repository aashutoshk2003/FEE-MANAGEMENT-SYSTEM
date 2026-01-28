import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LateFee } from './late-fee.entity';
import { LateFeeService } from './late-fee.service';
import { LateFeeController } from './late-fee.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LateFee])],
  controllers: [LateFeeController],
  providers: [LateFeeService],
  exports: [LateFeeService],
})
export class LateFeeModule {}
