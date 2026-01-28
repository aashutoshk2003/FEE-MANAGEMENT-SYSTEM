import { Component, inject, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthErrorModalService } from '../../shared/auth-error-modal/auth-error-modal.service';
import { strongPasswordValidator } from '../../core/validators/password.validator';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faTasks, 
  faEnvelope, 
  faUser, 
  faLock, 
  faKey, 
  faEye, 
  faEyeSlash,
  faExclamationCircle, 
  faSignInAlt, 
  faSpinner, 
  faUserPlus 
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle, faGithub, faTwitter } from '@fortawesome/free-brands-svg-icons';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule, FontAwesomeModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('particlesContainer') particlesContainer!: ElementRef;
  private animationFrameId: number | null = null;
  private particles: any[] = [];
  private readonly PARTICLE_COUNT = 30;

  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  toast = inject(ToastService);
  modal = inject(AuthErrorModalService);
  
  loading = false;
  showPassword = false;

  // FontAwesome icons
  icons = {
    faTasks,
    faEnvelope,
    faUser,
    faLock,
    faKey,
    faEye,
    faEyeSlash,
    faExclamationCircle,
    faSignInAlt,
    faSpinner,
    faUserPlus,
    faGoogle,
    faGithub,
    faTwitter
  };

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, strongPasswordValidator()]]
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['verified'] === 'true') {
        const redirectToList = params['redirectToList'];
        
        if (redirectToList) {
          this.toast.showSuccess('Email verified successfully! You can now log in.');
        } else {
          this.toast.showSuccess('Email verified successfully! You can now log in.');
        }
        
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
      }
    });
  }

  ngAfterViewInit() {
    this.initParticles();
    this.animateParticles();
  }

  ngOnDestroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  private initParticles() {
    const container = this.particlesContainer.nativeElement;
    const { width, height } = container.getBoundingClientRect();

    for (let i = 0; i < this.PARTICLE_COUNT; i++) {
      this.particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 3 + 1,
        speedX: Math.random() * 0.5 - 0.25,
        speedY: Math.random() * 0.5 - 0.25,
        color: `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.1})`
      });
    }
  }

  private animateParticles() {
    const container = this.particlesContainer.nativeElement;
    const ctx = container.getContext('2d');
    const { width, height } = container.getBoundingClientRect();

    // Set canvas size
    container.width = width;
    container.height = height;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      this.particles.forEach(particle => {
        // Update position
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Bounce off edges
        if (particle.x < 0 || particle.x > width) particle.speedX *= -1;
        if (particle.y < 0 || particle.y > height) particle.speedY *= -1;

        // Draw particle
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });

      this.animationFrameId = requestAnimationFrame(animate);
    };

    animate();
  }

  loginWith(provider: string) {
    this.loading = true;
    // This is a placeholder - implement your social login logic here
    this.toast.showInfo(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login coming soon!`);
    this.loading = false;
  }

  submit() {
    if (this.form.invalid) {
      this.toast.showError('Please fill all required fields correctly.');
      return;
    }

    this.loading = true;

    this.auth.login(this.form.value).subscribe({
      next: (res: any) => {
        sessionStorage.setItem('token', res.data.accessToken);
        
        // Store user data from response
        if (res.data.user) {
          this.auth.setCurrentUser(res.data.user);
        }
        
        this.toast.showSuccess('Login successful! Redirecting...');
        
        const redirectPath = sessionStorage.getItem('redirectAfterLogin');
        
        setTimeout(() => {
          if (redirectPath) {
            sessionStorage.removeItem('redirectAfterLogin');
            this.router.navigate([redirectPath]);
          } else {
            this.router.navigate(['/dashboard']);
          }
        }, 600);
      },
      error: (err) => {
        console.error('Login error', err);
        this.loading = false;

        const msg = err?.error?.message || 'Login failed';

        if (msg === 'Invalid credentials') {
          this.form.get('email')?.setErrors({ server: msg });
          this.form.get('password')?.setErrors({ server: msg });
          this.modal.open('Login failed', msg, { email: msg, password: msg });
          return;
        }

        if (msg === 'Please verify your email before logging in.' || err.status === 403) {
          this.modal.open('Email not verified', msg);
          return;
        }

        this.modal.open('Login failed', msg);
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}