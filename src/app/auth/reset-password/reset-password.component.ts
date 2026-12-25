import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapEyeFill, bootstrapEyeSlashFill } from '@ng-icons/bootstrap-icons';
import { AuthService } from '../../_service/auth.service';
import { SeoService } from '../../_service/seo.service';

type ResetState = 'checking' | 'form' | 'invalid' | 'done';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css'],
  standalone: true,
  providers: [provideIcons({ bootstrapEyeFill, bootstrapEyeSlashFill })],
  imports: [CommonModule, ReactiveFormsModule, NgIcon]
})
export class ResetPasswordComponent implements OnInit, OnDestroy {
  resetForm: FormGroup;
  state: ResetState = 'checking';
  isLoading = false;
  errorMessage = '';
  showPassword = false;
  showConfirmPassword = false;
  private token = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private seo: SeoService
  ) {
    this.resetForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required]
      },
      { validators: this.passwordMatchValidator }
    );
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParams['token'] || '';

    if (!this.token) {
      this.state = 'invalid';
      this.errorMessage = 'Lien incomplet.';
      return;
    }

    this.authService.verifyResetToken(this.token)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.state = res.valid ? 'form' : 'invalid';
        },
        error: (error) => {
          this.state = 'invalid';
          this.errorMessage = typeof error === 'string' ? error : 'Lien invalide ou expiré';
        }
      });
    this.seo.update({
      title: 'Nouveau mot de passe - Portfolio de Jester CESAR',
      description: 'Réinitialisez votre mot de passe pour accéder à votre compte.',
      noindex: true
    });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    if (!password || !confirmPassword) return null;
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  passwordStrength(): number {
    const value: string = this.resetForm.get('password')?.value || '';
    if (!value) return 0;
    let score = 0;
    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
    return Math.max(1, score);
  }

  getEmailError(): string {
    const control = this.resetForm.get('email');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Email requis';
    if (control.hasError('email')) return 'Email invalide';
    return '';
  }

  getPasswordError(): string {
    const control = this.resetForm.get('password');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Mot de passe requis';
    if (control.hasError('minlength')) return 'Minimum 8 caractères';
    return '';
  }

  getConfirmPasswordError(): string {
    const control = this.resetForm.get('confirmPassword');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Confirmation requise';
    if (this.resetForm.hasError('passwordMismatch')) return 'Les mots de passe ne correspondent pas';
    return '';
  }

  onSubmit(): void {
    if (this.resetForm.invalid || this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password } = this.resetForm.value;

    this.authService.resetPassword({ token: this.token, email: email.trim(), password })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.state = 'done';
        },
        error: (error) => {
          this.isLoading = false;
          const message = typeof error === 'string' ? error : 'Erreur lors de la réinitialisation';
          this.errorMessage = message;

          // Lien consommé, expiré ou bloqué : inutile de laisser le formulaire affiché
          if (/lien|tentatives/i.test(message) && !/e-mail incorrecte/i.test(message)) {
            this.state = 'invalid';
          }
        }
      });
  }

  goToForgotPassword(): void {
    this.router.navigate(['/auth/forgot-password']);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login'], this.state === 'done' ? { queryParams: { reset: 'success' } } : {});
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}