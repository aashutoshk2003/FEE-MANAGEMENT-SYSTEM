import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from '../config/database.config';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...databaseConfig,
      autoLoadEntities: true, // This will automatically load entities
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
