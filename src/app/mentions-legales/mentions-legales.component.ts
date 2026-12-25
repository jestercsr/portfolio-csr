import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  bootstrapArrowUpShort,
  bootstrapPrinterFill,
} from '@ng-icons/bootstrap-icons';
import { ContactService } from '../_service/contact.service';
import { SeoService } from '../_service/seo.service';

interface LegalSection {
  id: string;
  label: string;
}

@Component({
  selector: 'app-mentions-legales',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, NgIcon],
  templateUrl: './mentions-legales.component.html',
  styleUrls: ['./mentions-legales.component.css'],
  providers: [
    provideIcons({
      bootstrapPrinterFill,
      bootstrapArrowUpShort,
    }),
  ],
})
export class MentionsLegalesComponent implements AfterViewInit, OnDestroy, OnInit {
  readonly sections: LegalSection[] = [
    { id: 'identite', label: "Identité de l'entreprise" },
    { id: 'coordonnees', label: 'Coordonnées' },
    { id: 'immatriculation', label: "Numéros d'immatriculation" },
    { id: 'activite', label: 'Activités' },
    { id: 'publication', label: 'Direction de publication' },
    { id: 'hebergement', label: 'Hébergement du site' },
    { id: 'propriete', label: 'Propriété intellectuelle' },
    { id: 'conditions', label: "Conditions d'utilisation" },
    { id: 'donnees', label: 'Protection des données' },
    { id: 'litiges', label: 'Litiges' },
    { id: 'contact', label: 'Contact' },
  ];

  readonly lastUpdate = '3 novembre 2025';
  readonly maxLength = 500;

  // Formulaire
  name = '';
  email = '';
  subject = '';
  message = '';
  consent = false;
  isSending = false;
  submitted = false;
  successMessage = '';
  errorMessage = '';

  // Navigation
  activeSection = 'identite';
  showBackToTop = false;

  @ViewChild('pageHead') pageHead?: ElementRef<HTMLElement>;

  private sectionObserver?: IntersectionObserver;
  private headObserver?: IntersectionObserver;
  private subscriptions: Subscription[] = [];

  constructor(
    private contactService: ContactService,
    private seo: SeoService,
    private el: ElementRef<HTMLElement>
  ) {}

  ngOnInit(): void {
    this.seo.update({
      title: 'Mentions Légales - Portfolio de Jester CESAR',
      description: "Découvrez les mentions légales du portfolio de Jester CESAR, incluant l'identité, les coordonnées et la protection des données.",
    });
  }

  get charCount(): number {
    return this.message.length;
  }

  ngAfterViewInit(): void {
    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.activeSection = entry.target.getAttribute('id') || '';
          }
        });
      },
      { root: null, rootMargin: '-120px 0px -60% 0px', threshold: 0.15 }
    );
    this.el.nativeElement
      .querySelectorAll<HTMLElement>('section[id]')
      .forEach((s) => this.sectionObserver!.observe(s));

    if (this.pageHead) {
      this.headObserver = new IntersectionObserver(
        ([entry]) => {
          this.showBackToTop = !entry.isIntersecting;
        },
        { threshold: 0 }
      );
      this.headObserver.observe(this.pageHead.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
    this.headObserver?.disconnect();
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  private scrollBehavior(): ScrollBehavior {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
  }

  scrollToSection(sectionId: string): void {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' });
      this.activeSection = sectionId;
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
  }

  printPage(): void {
    window.print();
  }

  isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    const valid =
      this.name.trim() &&
      this.isValidEmail(this.email) &&
      this.subject &&
      this.message.trim() &&
      this.consent;

    if (!valid) {
      this.errorMessage =
        'Vérifiez les champs signalés avant d’envoyer votre demande.';
      return;
    }

    this.isSending = true;

    const sub = this.contactService
      .sendMessageViaML({
        name: this.name,
        email: this.email,
        subject: this.subject,
        message: this.message,
      })
      .subscribe({
        next: () => {
          this.successMessage = 'Message envoyé avec succès.';
          this.isSending = false;
          this.submitted = false;
          this.name = '';
          this.email = '';
          this.subject = '';
          this.message = '';
          this.consent = false;
        },
        error: () => {
          this.errorMessage = 'Erreur lors de l’envoi du message. Veuillez réessayer.';
          this.isSending = false;
        },
      });

    this.subscriptions.push(sub);
  }
}