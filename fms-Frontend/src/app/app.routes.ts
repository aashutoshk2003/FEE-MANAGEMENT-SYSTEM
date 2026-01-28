import { Routes } from '@angular/router';

// Auth Pages
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { VerifyEmailComponent } from './auth/verify-email/verify-email.component';

// Layout
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

// Dashboard Pages
import { DashboardComponent } from './dashboard/dashboard.component';

import { AcademicYearsPageComponent } from './academic/academic-years-page/academic-years-page.component';
import { ClassesPageComponent } from './academic/classes-page/classes-page.component';
import { StudentsPageComponent } from './academic/students-page/students-page.component';
import { StudentClassMappingsPageComponent } from './academic/student-class-mappings-page/student-class-mappings-page.component';
import { FeeStructuresPageComponent } from './academic/fee-structures-page/fee-structures-page.component';
import { EMIPageComponent } from './academic/emi-page/emi-page.component';
import { PaymentsPageComponent } from './academic/payments-page/payments-page.component';

// Reports
import { REPORTS_ROUTES } from './reports/reports.routes';

// Guards
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  // AUTH ROUTES (NO SIDEBAR OR NAVBAR)
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'auth/verify/:token', component: VerifyEmailComponent },

  // PROTECTED ROUTES (USE MAIN LAYOUT)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'academic-years', component: AcademicYearsPageComponent },
      { path: 'classes', component: ClassesPageComponent },
      { path: 'students', component: StudentsPageComponent },
      { path: 'student-class-mappings', component: StudentClassMappingsPageComponent },
      { path: 'fee-structures', component: FeeStructuresPageComponent },
      { path: 'emi', component: EMIPageComponent },
      { path: 'payments', component: PaymentsPageComponent },
      { path: 'reports', children: REPORTS_ROUTES },
    ]
  },

  // FALLBACK
  { path: '**', redirectTo: 'auth/login' }
];
