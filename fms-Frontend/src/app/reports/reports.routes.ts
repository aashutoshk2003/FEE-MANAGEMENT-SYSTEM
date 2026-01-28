import { Routes } from '@angular/router';
import { ReportsComponent } from './reports.component';
import { StudentWiseFeeStatusComponent } from './components/student-wise-fee-status.component';
import { ClassWiseFeeCollectionComponent } from './components/class-wise-fee-collection.component';
import { AcademicYearSummaryComponent } from './components/academic-year-summary.component';
import { PaidVsPendingComponent } from './components/paid-vs-pending.component';
import { LateFeeCollectionComponent } from './components/late-fee-collection.component';
import { EMIOutstandingComponent } from './components/emi-outstanding.component';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    component: ReportsComponent,
    children: [
      {
        path: '',
        redirectTo: 'student-wise-fee-status',
        pathMatch: 'full'
      },
      {
        path: 'student-wise-fee-status',
        component: StudentWiseFeeStatusComponent,
        data: { title: 'Student-Wise Fee Status Report' }
      },
      {
        path: 'class-wise-fee-collection',
        component: ClassWiseFeeCollectionComponent,
        data: { title: 'Class-Wise Fee Collection Report' }
      },
      {
        path: 'academic-year-summary',
        component: AcademicYearSummaryComponent,
        data: { title: 'Academic Year Summary Report' }
      },
      {
        path: 'paid-vs-pending',
        component: PaidVsPendingComponent,
        data: { title: 'Paid vs Pending Report' }
      },
      {
        path: 'late-fee-collection',
        component: LateFeeCollectionComponent,
        data: { title: 'Late Fee Collection Report' }
      },
      {
        path: 'emi-outstanding',
        component: EMIOutstandingComponent,
        data: { title: 'EMI Outstanding Report' }
      }
    ]
  }
];
