import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthErrorModalService } from '../../shared/auth-error-modal/auth-error-modal.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { strongPasswordValidator, getPasswordStrength } from '../../core/validators/password.validator';

// Custom email validator for stricter validation
export function strictEmailValidator(control: AbstractControl): ValidationErrors | null {
  const email = control.value;
  if (!email) return null;
  
  // Strict email regex pattern
  const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  const isValid = emailPattern.test(email.toLowerCase());
  
  return isValid ? null : { invalidEmail: true };
}

// Import FontAwesome
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faUserPlus, 
  faUserCircle, 
  faUser, 
  faEnvelope, 
  faAt, 
  faLock, 
  faKey, 
  faEye, 
  faEyeSlash,
  faExclamationCircle, 
  faSpinner, 
  faSignInAlt,
  faShieldAlt,
  faInfoCircle,
  faCheck,
  faUserTag,
  faChevronDown
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule, FontAwesomeModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  toast = inject(ToastService);
  modal = inject(AuthErrorModalService);
  http = inject(HttpClient);

  loading = false;
  showPassword = false;
  acceptedTerms = false;
  invitationToken: string | null = null;
  invitationDetails: any = null;
  loadingInvitation = false;

  // FontAwesome icons
  icons = {
    faUserPlus,
    faUserCircle,
    faUser,
    faEnvelope,
    faAt,
    faLock,
    faKey,
    faEye,
    faEyeSlash,
    faExclamationCircle,
    faSpinner,
    faSignInAlt,
    faShieldAlt,
    faInfoCircle,
    faCheck,
    faUserTag,
    faChevronDown,
  };

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, strictEmailValidator]],
    password: ['', [Validators.required, strongPasswordValidator()]],
    confirmPassword: ['', [Validators.required]],
    role: ['STUDENT']
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(formGroup: any) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  ngOnInit() {
    // Check for invitation token in query params
    this.route.queryParams.subscribe(params => {
      if (params['invitation']) {
        this.invitationToken = params['invitation'];
        this.loadInvitationDetails();
      }
    });
  }

  loadInvitationDetails() {
    if (!this.invitationToken) return;

    this.loadingInvitation = true;
    const apiUrl = environment.apiUrl || 'http://localhost:5000';
    
    this.http.get(`${apiUrl}/auth/invitation/${this.invitationToken}`).subscribe({
      next: (response: any) => {
        this.invitationDetails = response.invitation;
        // Pre-fill email from invitation
        if (this.invitationDetails?.email) {
          this.form.patchValue({ email: this.invitationDetails.email });
        }
        this.loadingInvitation = false;
      },
      error: (err) => {
        console.error('Error loading invitation:', err);
        this.toast.showError('Invalid or expired invitation link');
        this.loadingInvitation = false;
        // Remove invalid invitation token from URL
        this.router.navigate(['/auth/register'], { replaceUrl: true });
      }
    });
  }

  submit() {
    if (this.form.invalid) {
      this.toast.showError('Please fill all required fields correctly.');
      return;
    }

    if (!this.acceptedTerms) {
      this.toast.showError('You must accept the terms and conditions.');
      return;
    }

    this.loading = true;

    const payload = {
      name: this.form.value.name,
      email: this.form.value.email,
      password: this.form.value.password,
      confirmPassword: this.form.value.confirmPassword,
      role: this.form.value.role
    };

    this.auth.register(payload).subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response.success) {
          this.toast.showSuccess(response.message || 'Registration successful! You can now login.');
          
          // Clear the form
          this.form.reset();
          this.acceptedTerms = false;
          
          // Navigate directly to login page
          this.router.navigate(['/auth/login']);
        } else {
          this.toast.showError(response.message || 'Registration failed');
        }
      },
      error: (err) => {
        console.error('Registration error', err);
        this.loading = false;

        const msg = err?.error?.message || 'Registration failed';

        // Map server messages to form field errors when appropriate
        if (msg === 'Email already exists') {
          this.form.get('email')?.setErrors({ server: msg });
          this.modal.open('Registration failed', msg, { email: msg });
          return;
        }

        // Handle validation errors
        if (err?.error?.errors && Array.isArray(err.error.errors)) {
          err.error.errors.forEach((error: string) => {
            if (error.includes('Password')) {
              this.form.get('password')?.setErrors({ server: error });
            } else if (error.includes('Email')) {
              this.form.get('email')?.setErrors({ server: error });
            } else if (error.includes('Name')) {
              this.form.get('name')?.setErrors({ server: error });
            }
          });
        }

        // Fallback: show modal with message
        this.modal.open('Registration failed', msg);
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  getPasswordStrengthPercentage(): number {
    const password = this.form.get('password')?.value || '';
    return getPasswordStrength(password).percentage;
  }

  getPasswordStrengthText(): string {
    const password = this.form.get('password')?.value || '';
    return getPasswordStrength(password).text;
  }

  getPasswordStrengthClass(): string {
    const password = this.form.get('password')?.value || '';
    return getPasswordStrength(password).class;
  }

  getPasswordRequirements() {
    const password = this.form.get('password')?.value || '';
    return getPasswordStrength(password).requirements;
  }
}