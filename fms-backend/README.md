# Fee Management System (FMS) - Backend

## Project Overview

The Fee Management System (FMS) backend is a production-grade RESTful API service designed to handle comprehensive fee management operations for educational institutions. This repository contains the backend implementation only, providing robust APIs for student management, fee processing, payment tracking, and administrative reporting.

## Tech Stack

- **Backend Framework**: NestJS (Node.js)
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger/OpenAPI
- **Validation**: Class-validator & Class-transformer
- **Security**: Helmet, CORS, Express Rate Limiting

## Core Features

### Student & Class Management
- Student registration, profile management, and enrollment tracking
- Class creation, management, and student-class mapping
- Academic year management with semester/term support

### Fee Structure & EMI Engine
- Flexible fee structure configuration with customizable components
- EMI (Equated Monthly Installment) calculation and management
- Automated payment scheduling and due date tracking

### Payments & Receipts
- Multi-payment gateway integration support
- Real-time payment processing and status tracking
- Automated receipt generation with PDF support
- Payment history and transaction logging

### Late Fee System
- Configurable late fee calculation rules
- Automated penalty application based on due dates
- Grace period management and fee waiver options

### Reporting Module
- Comprehensive financial reports and analytics
- Student fee status and payment summaries
- Revenue tracking and collection reports
- Export capabilities for administrative use

### Security & RBAC
- Role-based access control (Admin, Staff, Student)
- Secure API endpoints with JWT authentication
- Input validation and sanitization
- Rate limiting and request throttling

## Module Overview

### Academics Module
Handles academic year management, class organization, and curriculum structure. Provides the foundation for student enrollment and fee allocation.

### Students Module
Manages student profiles, enrollment status, and academic records. Integrates with class management for proper student-fee mapping.

### Fees Module
The core financial engine comprising:
- **Fee Structure**: Configurable fee components and pricing
- **EMI**: Installment calculation and scheduling
- **Payments**: Transaction processing and gateway integration
- **Late Fees**: Penalty calculation and application
- **Receipts**: Document generation and management

### Reports Module
Generates analytical reports and provides data insights for administrative decision-making. Supports multiple export formats and filtering options.

### Authentication Module
Handles user authentication, authorization, and session management. Implements JWT-based security with role-based permissions.

## Authentication & Authorization

The system implements JWT-based authentication with role-based access control:

- **Admin**: Full system access including user management, fee configuration, and administrative functions
- **Staff**: Limited access to student management, fee collection, and reporting functions
- **Student**: Self-service access to personal fee status, payment history, and receipt downloads

Authentication tokens include user roles and permissions, enabling granular access control across all API endpoints.

## Architecture Overview

The backend follows NestJS's modular architecture with clear separation of concerns:

- **Controllers**: Handle HTTP requests, input validation, and response formatting
- **Services**: Contain business logic, data processing, and external service integrations
- **Entities**: Define database schema and data relationships using TypeORM decorators
- **DTOs**: Data transfer objects for request/response validation
- **Guards**: Implement authentication and authorization logic
- **Filters**: Handle exceptions and error responses consistently

Each module is self-contained with its own controllers, services, and entities, promoting maintainability and scalability.

## API Documentation

Swagger/OpenAPI documentation is automatically generated and available at `/api/docs` when the application is running. This provides comprehensive API exploration capabilities including:

- Interactive API testing interface
- Request/response schema documentation
- Authentication requirement details
- Parameter validation rules

## Setup Instructions

### Prerequisites

- **Node.js**: Version 18.x or higher
- **PostgreSQL**: Version 13.x or higher
- **npm**: Version 8.x or higher (comes with Node.js)
- **Git**: For cloning the repository

### Project Setup

```bash
# Clone the repository
git clone <repository-url>
cd fms-backend

# Install dependencies
npm install
```

### Environment Configuration

Create a `.env` file in the project root with the following required variables:

- **NODE_ENV**: Application environment (development/production)
- **PORT**: Server port number (default: 3000)
- **DB_HOST**: PostgreSQL database host
- **DB_PORT**: PostgreSQL database port
- **DB_USERNAME**: Database user credentials
- **DB_PASSWORD**: Database password
- **DB_DATABASE**: Database name for the application
- **JWT_SECRET**: Secret key for JWT token signing
- **JWT_EXPIRES_IN**: JWT token expiration time
- **ALLOWED_ORIGINS**: Allowed CORS origins for API access

### Database Setup

```bash
# Create PostgreSQL database
createdb fms_database

# Generate initial migration (run once)
npm run migration:generate -- InitialMigration

# Run database migrations
npm run migration:run

# (Optional) Seed database with initial data
npm run seed:run
```

**Migration Commands**:
- `npm run migration:generate -- <migration-name>` - Create new migration
- `npm run migration:run` - Apply pending migrations
- `npm run migration:revert` - Undo last migration
- `npm run migration:show` - Show migration status

### Running the Application

```bash
# Development mode with hot reload
npm run start:dev

# Production build and run
npm run build
npm run start:prod
```

### API Documentation Access

- **Swagger Documentation**: `http://localhost:3000/api/docs`
- **Health Check**: `http://localhost:3000/health`

**Note**: All API endpoints except health check require JWT authentication. Use the `/auth/login` endpoint to obtain authentication tokens for accessing secured endpoints.

---

## Assumptions & Limitations

### Business Assumptions

- **Institution Structure**: System assumes educational institutions operate with defined academic years, semesters/terms, and hierarchical class structures
- **Student Enrollment**: Assumes students are enrolled in specific classes within academic years with clear fee obligations
- **Fee Structure**: Assumes fee structures are standardized per class/academic year with predictable payment schedules
- **Payment Methods**: Assumes payments are processed through manual or semi-automated methods with manual reconciliation
- **Academic Calendar**: Assumes fixed academic year cycles with predictable start/end dates for fee calculations

### Technical Assumptions

- **Backend-Only System**: Designed as a pure backend API service without any user interface components
- **Database Environment**: Assumes PostgreSQL database availability with proper configuration and maintenance
- **Authentication Model**: Assumes JWT-based authentication is sufficient for API security and user management
- **API Consumption**: Assumes APIs will be consumed via Swagger documentation or external client applications
- **Deployment Environment**: Assumes Node.js runtime environment with necessary system dependencies

### Known Limitations

- **No Frontend Included**: System provides only backend APIs without any user interface for end-users
- **No External Payment Gateway Integration**: Payment processing requires manual implementation or third-party service integration
- **API-Based Reports Only**: Reporting functionality limited to API responses without built-in export capabilities
- **Manual Data Synchronization**: No automated synchronization with external student information systems
- **Limited Notification System**: No built-in SMS, email, or push notification capabilities

### Out-of-Scope Features

- **Mobile/Web UI**: No user interface development for mobile or web applications
- **SMS/Email Notifications**: No communication system for alerts, reminders, or confirmations
- **Real-Time Payment Gateway**: No live payment processing integration with banking systems
- **Advanced Analytics**: No predictive analytics or machine learning capabilities
- **Multi-Tenant Architecture**: Single-tenant design without institutional isolation features

### Future Enhancements

- **Frontend Integration**: Development of web and mobile applications for complete user experience
- **Payment Gateway Integration**: Integration with popular payment processors for automated transactions
- **Advanced Analytics & Exports**: Enhanced reporting with data visualization and multiple export formats
- **Notification System**: Implementation of automated email, SMS, and push notifications
- **Multi-Tenant Support**: Scalable architecture for serving multiple educational institutions

---

**Note**: This repository contains only the backend API implementation. Frontend applications should connect to these APIs for complete system functionality.
