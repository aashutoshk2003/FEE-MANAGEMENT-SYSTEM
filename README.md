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



# fee-management-system --Frontend
# 🎓 Education Management System (EMS)

A comprehensive, modern web application for managing educational institutions, built with Angular 21, TypeScript, and Tailwind CSS. This system provides complete functionality for managing students, classes, fee structures, payments, and academic reporting.

## ✨ Features

### 🏫 Academic Management
- **Academic Years**: Manage academic year cycles and configurations
- **Class Management**: Create and organize classes with detailed information
- **Student Management**: Comprehensive student records with enrollment tracking
- **Student-Class Mappings**: Efficient assignment of students to classes

### 💰 Financial Management
- **Fee Structures**: Flexible fee configuration and management
- **EMI Plans**: Installment payment options for students
- **Payment Processing**: Secure payment tracking and management
- **Late Fee Calculation**: Automated late fee computation

### 📊 Reporting & Analytics
- **Dashboard Analytics**: Real-time statistics and insights
- **Financial Reports**: Comprehensive payment and fee reports
- **Academic Reports**: Student performance and enrollment analytics
- **Export Capabilities**: Excel export functionality using XLSX

### 🔐 Authentication & Security
- **User Authentication**: Secure login and registration system
- **Email Verification**: Account verification via email
- **Route Protection**: Authenticated access to protected features
- **Error Handling**: Comprehensive error management and user feedback

## 🛠️ Tech Stack

### Frontend Framework
- **Angular 21** - Modern, component-based framework
- **TypeScript 5.9** - Type-safe JavaScript superset
- **RxJS 7.8** - Reactive programming for asynchronous operations

### UI & Styling
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **PostCSS 8.5** - CSS transformation tool
- **Font Awesome 7.1** - Icon library integration

### Development Tools
- **Angular CLI 21.0** - Command-line interface for Angular
- **ESLint 9.39** - Code linting and quality assurance
- **Prettier 3.7** - Code formatting and style consistency
- **Vitest 4.0** - Fast unit testing framework

### Additional Libraries
- **XLSX 0.18** - Excel file generation and parsing
- **Angular FontAwesome** - Icon components for Angular

## 🚀 Getting Started

### Prerequisites
- Node.js (version 18 or higher)
- npm (version 10.8.2 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nest-todo-app-master/client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run start
   # or
   ng serve
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200/`

### Available Scripts

```bash
# Start development server
npm run start

# Build for production
npm run build

# Build in watch mode for development
npm run watch

# Run unit tests
npm run test

# Run linting
npm run lint
```

## 📁 Project Structure

```
src/
├── app/
│   ├── academic/           # Academic management modules
│   │   ├── academic-years/
│   │   ├── classes/
│   │   ├── students/
│   │   ├── fee-structures/
│   │   ├── emi/
│   │   └── payments/
│   ├── auth/              # Authentication components
│   ├── core/              # Core services and utilities
│   ├── dashboard/         # Main dashboard with analytics
│   ├── layout/            # Layout components (sidebar, header)
│   ├── reports/           # Reporting and analytics
│   └── shared/            # Shared components and utilities
├── environments/          # Environment configurations
└── styles/              # Global styles and Tailwind CSS
```

## 🌐 Application Routes

### Public Routes
- `/auth/login` - User login
- `/auth/register` - User registration
- `/auth/verify/:token` - Email verification

### Protected Routes (Authentication Required)
- `/dashboard` - Main dashboard with statistics
- `/academic-years` - Academic year management
- `/classes` - Class management
- `/students` - Student management
- `/student-class-mappings` - Student-class assignments
- `/fee-structures` - Fee configuration
- `/emi` - EMI plan management
- `/payments` - Payment processing
- `/reports` - Various reports and analytics

## 🎯 Key Components

### Dashboard
- Real-time statistics for students, classes, and finances
- Payment tracking and revenue analytics
- Active vs inactive student monitoring
- Late fee and EMI outstanding tracking

### Academic Management
- Complete CRUD operations for academic entities
- Bulk operations and data import/export
- Validation and error handling
- Responsive design for all screen sizes

### Financial System
- Flexible fee structure configuration
- Automated payment processing
- EMI calculation and tracking
- Late fee computation with customizable rules

## 🔧 Development

### Code Generation

Generate new components using Angular CLI:

```bash
# Generate a new component
ng generate component component-name

# Generate a new service
ng generate service service-name

# Generate a new module
ng generate module module-name

# For all available schematics
ng generate --help
```

### Code Style

This project uses:
- **Prettier** for code formatting
- **ESLint** for code quality
- **Angular ESLint** for Angular-specific rules

### Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test -- --watch

# Run tests with coverage
npm run test -- --coverage
```

## 📦 Build & Deployment

### Production Build

```bash
# Build for production
npm run build

# Build with specific configuration
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

### Environment Configurations

- `environment.ts` - Development environment
- `environment.prod.ts` - Production environment (create if needed)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the [Angular Documentation](https://angular.dev/)
- Review the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli)

## 🔄 Version History

- **v1.0.0** - Initial release with core EMS functionality
- **Current** - Angular 21 with modern features and optimizations

---

**Built with ❤️ using Angular 21 and modern web technologies**
