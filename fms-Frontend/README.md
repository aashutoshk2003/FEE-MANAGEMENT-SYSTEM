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
