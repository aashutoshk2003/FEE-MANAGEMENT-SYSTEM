import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { AcademicYearModule } from './academics/academic-year/academic-year.module';
import { ClassModule } from './academics/classes/class.module';
import { StudentModule } from './students/student.module';
import { StudentClassMappingModule } from './students/student-class-mapping/student-class-mapping.module';
import { FeeStructureModule } from './fees/fee-structure/fee-structure.module';
import { EMIModule } from './fees/emi/emi.module';
import { PaymentModule } from './fees/payments/payment.module';
import { LateFeeModule } from './fees/late-fees/late-fee.module';
import { ReceiptModule } from './fees/receipts/receipt.module';
import { ReportsModule } from './reports/reports.module';
import { databaseConfig } from './config/database.config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(databaseConfig),
    AuthModule,
    AcademicYearModule,
    ClassModule,
    StudentModule,
    StudentClassMappingModule,
    FeeStructureModule,
    EMIModule,
    PaymentModule,
    LateFeeModule,
    ReceiptModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
