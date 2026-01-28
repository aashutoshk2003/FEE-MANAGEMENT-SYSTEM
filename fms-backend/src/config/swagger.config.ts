import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('FMS Backend API')
    .setDescription('Fee Management System Backend API Documentation')
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Enter JWT token',
      name: 'Authorization',
      in: 'header',
    })
    .addTag('auth', 'Authentication endpoints')
    .addTag('students', 'Student management endpoints')
    .addTag('classes', 'Class management endpoints')
    .addTag('academic-years', 'Academic year management endpoints')
    .addTag('fee-structures', 'Fee structure management endpoints')
    .addTag('emi', 'EMI schedule management endpoints')
    .addTag('late-fees', 'Late fee management endpoints')
    .addTag('payments', 'Payment processing endpoints')
    .addTag('receipts', 'Receipt management endpoints')
    .addTag('reports', 'Report generation endpoints')
    .addTag('student-class-mappings', 'Student-class mapping endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}
