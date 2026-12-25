import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../_service/auth.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapEyeFill, bootstrapEyeSlashFill } from '@ng-icons/bootstrap-icons';
import { SeoService } from '../../_service/seo.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: true,
  providers: [provideIcons({ bootstrapEyeFill, bootstrapEyeSlashFill })],
  imports: [CommonModule, ReactiveFormsModule, NgIcon]
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  showPassword = false;
  returnUrl = '/dashboard';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private seo: SeoService,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParams;
    this.returnUrl = params['returnUrl'] || '/dashboard';

    // Message affiché après une réinitialisation réussie
    if (params['reset'] === 'success') {
      this.successMessage = 'Mot de passe modifié. Vous pouvez vous connecter.';
    }

    if (this.authService.isAuthenticated()) {
      this.router.navigateByUrl(this.returnUrl);
    }
    this.seo.update({
      title: 'Connexion - Portfolio de Jester CESAR',
      description: 'Connectez-vous pour accéder au tableau de bord.',
      noindex: true
    });
  }

  getEmailError(): string {
    const control = this.loginForm.get('email');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Email requis';
    if (control.hasError('email')) return 'Email invalide';
    return '';
  }

  getPasswordError(): string {
    const control = this.loginForm.get('password');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Mot de passe requis';
    if (control.hasError('minlength')) return 'Minimum 8 caractères';
    return '';
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigateByUrl(this.returnUrl);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = typeof error === 'string' ? error : 'Erreur lors de la connexion';
        }
      });
  }

  goToForgotPassword(): void {
    const email = this.loginForm.get('email')?.value;
    this.router.navigate(['/auth/forgot-password'], {
      queryParams: email ? { email } : {}
    });
  }

  goToHome(): void {
    this.router.navigate(['/']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}