import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { CvComponent } from './cv/cv.component';
import { ContactComponent } from './contact/contact.component';
import { TemplateComponent } from './template/template.component';
import { MentionsLegalesComponent } from './mentions-legales/mentions-legales.component';
import { TarifsComponent } from './tarifs/tarifs.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { authGuard } from './_service/auth.guard';
import { LoginComponent } from './auth/login/login.component';
import { SignupComponent } from './auth/signup/signup.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './auth/reset-password/reset-password.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { CaseStudyComponent } from './case-study/case-study.component';
import { ConfidentialiteComponent } from './confidentialite/confidentialite.component';
import { FaqComponent } from './faq/faq.component';
import { BlogComponent } from './blog/blog.component';
import { BlogPostComponent } from './blog-post/blog-post.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'portfolio', component: PortfolioComponent },
    { path: 'portfolio/:slug', component: CaseStudyComponent },
    { path: 'cv', component: CvComponent },
    { path: 'contact', component: ContactComponent },
    { path: 'template', component: TemplateComponent },
    { path: 'mentions-legales', component: MentionsLegalesComponent },
    { path: 'tarif', component: TarifsComponent },
    { path: 'auth', children: [ { path: 'login', component: LoginComponent }, { path: 'signup', component: SignupComponent }, { path: 'forgot-password', component: ForgotPasswordComponent }, { path: 'reset-password', component: ResetPasswordComponent } ] },
    { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard], },
    { path: 'confidentialite', component: ConfidentialiteComponent },
    { path: 'faq', component: FaqComponent },
    { path: 'blog', component: BlogComponent },
    { path: 'blog/:slug', component: BlogPostComponent },
    { path: '404', component: NotFoundComponent },
    { path: '**', component: NotFoundComponent, pathMatch: 'full' }
];
