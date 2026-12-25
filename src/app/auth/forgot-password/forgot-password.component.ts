import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  bootstrapEyeFill,
  bootstrapEyeSlashFill,
} from '@ng-icons/bootstrap-icons';
import { provideIcons } from '@ng-icons/core';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../_service/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SeoService } from '../../_service/seo.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
  standalone: true,
  providers: [provideIcons({ bootstrapEyeFill, bootstrapEyeSlashFill })],
  imports: [CommonModule, ReactiveFormsModule],
})

export class ForgotPasswordComponent implements OnInit, OnDestroy {
  forgotForm: FormGroup;
  isLoading = false;
  sent = false;
  errorMessage = '';
  cooldown = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private seo: SeoService
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    const email = this.route.snapshot.queryParams['email'];
    if (email) {
      this.forgotForm.patchValue({ email });
    }
    this.seo.update({
      title: 'Mot de passe oublié - Portfolio de Jester CESAR',
      description: 'Réinitialisez votre mot de passe pour accéder au tableau de bord.',
      noindex: true
    });
  }

  getEmailError(): string {
    const control = this.forgotForm.get('email');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Email requis';
    if (control.hasError('email')) return 'Email invalide';
    return '';
  }

  onSubmit(): void {
    if (this.forgotForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.forgotPassword(this.forgotForm.value.email.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.sent = true;
          this.startCooldown();
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = typeof error === 'string' ? error : 'Impossible d\'envoyer la demande';
        }
      });
  }

  again(): void {
    if (this.cooldown > 0) return;
    this.sent = false;
  }

  private startCooldown(): void {
    this.cooldown = 60;
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.cooldown--;
      if (this.cooldown <= 0 && this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }, 1000);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.destroy$.next();
    this.destroy$.complete();
  }
}
