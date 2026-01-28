import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../users/user.entity';
import { AcademicYear } from '../academics/academic-year/academic-year.entity';
import { Class } from '../academics/classes/class.entity';
import { Student } from '../students/student.entity';
import { StudentClassMapping } from '../students/student-class-mapping/student-class-mapping.entity';
import { FeeStructure } from '../fees/fee-structure/fee-structure.entity';
import { EMISchedule } from '../fees/emi/emi-schedule.entity';
import { Payment } from '../fees/payments/payment.entity';
import { LateFee } from '../fees/late-fees/late-fee.entity';
import { Receipt } from '../fees/receipts/receipt.entity';
import * as dotenv from 'dotenv';

dotenv.config();

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value;
};

const getEnvPort = (key: string, defaultValue: number): number => {
  const value = process.env[key];
  if (value === undefined) {
    return defaultValue;
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid number`);
  }
  return parsed;
};

export const databaseConfig: DataSourceOptions & TypeOrmModuleOptions = {
  type: 'postgres',
  host: getEnvVar('DB_HOST', 'localhost'),
  port: getEnvPort('DB_PORT', 5432),
  username: getEnvVar('DB_USERNAME'),
  password: getEnvVar('DB_PASSWORD'),
  database: getEnvVar('DB_DATABASE', 'FMS'),
  entities: [User, AcademicYear, Class, Student, StudentClassMapping, FeeStructure, EMISchedule, Payment, LateFee, Receipt],
  synchronize: getEnvVar('NODE_ENV', 'development') !== 'production',
  logging: getEnvVar('NODE_ENV', 'development') === 'development',
  migrationsRun: false,
  migrations: ['src/database/migrations/*.ts'],
};

// This is used by TypeORM CLI for migrations
export const dataSource = new DataSource(databaseConfig as DataSourceOptions);