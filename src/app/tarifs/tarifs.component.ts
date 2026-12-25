import { NgClass, NgFor, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NgbCollapseConfig, NgbModal, NgbModalModule, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { InvoiceModalComponent } from '../invoice-modal/invoice-modal.component';
import { SeoService } from '../_service/seo.service';
import { ProcessComponent } from '../process/process.component';

export interface DelayTier {
  label: string;
  days: string;
  price: number;
  isDefault?: boolean;
}
export interface PagesConfig {
  included: number;
  maxExtra: number;
  pricePerExtra: number;
}
export interface TicketsConfig {
  included: number;
  maxExtra: number;
  pricePerExtra: number;
}
export type RangeOptionType = 'checkbox' | 'select' | 'stepper';
export interface RangeOptionChoice {
  label: string;
  price: number;
}
export interface RangeOption {
  id: string;
  label: string;
  type: RangeOptionType;
  group?: string;
  price?: number;
  choices?: RangeOptionChoice[];
  defaultChoiceIndex?: number;
  unitPrice?: number;
  max?: number;
}
export interface QuoteOffer {
  type: string;
  prix: number;
  details?: string[];
  pages?: PagesConfig;
  tickets?: TicketsConfig;
  delays?: DelayTier[];
  unit?: 'jour' | 'range' | 'custom' | 'flat';
  joursDefault?: number;
  rangeMin?: number;
  rangeMax?: number;
  baseDescription?: string;
  rangeOptions?: RangeOption[];
}

@Component({
  selector: 'app-tarifs',
  imports: [NgClass, NgFor, NgIf, NgbModalModule, NgSwitch, NgSwitchCase, ProcessComponent],
  templateUrl: './tarifs.component.html',
  styleUrl: './tarifs.component.css',
})
export class TarifsComponent implements OnInit {
  formules: (QuoteOffer & { titre: string; delaisLabel: string; highlight: boolean })[] = [
    {
      titre: 'Formule Starter',
      type: 'Formule Starter',
      prix: 1500,
      details: [
        'Site vitrine (max 5 pages)',
        'Maquette simple',
        '1 formulaire de contact',
        'Cahier des charges personnalisé',
        'Mise en ligne (hébergement client)',
        '3 tickets de maintenance inclus',
      ],
      delaisLabel: 'Délais 10 à 15 jours (si plus de 15 jours → 2500 €)',
      pages: { included: 5, maxExtra: 3, pricePerExtra: 150 },
      tickets: { included: 3, maxExtra: 5, pricePerExtra: 30 },
      delays: [
        { label: 'Accéléré (7 jours)', days: '7', price: 1800 },
        { label: 'Standard (10-15 jours)', days: '10-15', price: 1500, isDefault: true },
        { label: 'Étendu (15 jours ou plus)', days: '+15', price: 2500 },
      ],
      highlight: false,
    },
    {
      titre: 'Formule Booster',
      type: 'Formule Booster',
      prix: 4000,
      details: [
        'Site vitrine / e-commerce léger (max 8 pages)',
        'Maquette responsive',
        'Formulaires avancés',
        'Dashboard admin personnalisé',
        'Aide à l’achat nom de domaine + hébergement',
        'SEO inclus',
        '6 tickets de maintenance inclus',
      ],
      delaisLabel: 'Délais 3 semaines (si plus de 22 jours → 6500 €)',
      pages: { included: 8, maxExtra: 4, pricePerExtra: 200 },
      tickets: { included: 6, maxExtra: 6, pricePerExtra: 30 },
      delays: [
        { label: 'Accéléré (10 jours)', days: '10', price: 5000 },
        { label: 'Standard (3 semaines)', days: '21', price: 4000, isDefault: true },
        { label: 'Étendu (22 jours ou plus)', days: '+22', price: 6500 },
      ],
      highlight: true,
    },
    {
      titre: 'Formule Pro Max',
      type: 'Formule Pro Max',
      prix: 7000,
      details: [
        'Accompagnement complet',
        'Site e-commerce ou app web (max 12 pages/modules)',
        'Plusieurs maquettes UX/UI',
        'Contrat de suivi mensuel possible',
        'Aide à la rédaction des contenus',
        'Interface admin complète (formulaires CRUD)',
        '10 tickets de maintenance inclus',
      ],
      delaisLabel: 'Délais 1 à 3 mois (si plus de 3 mois → 9000 €)',
      pages: { included: 12, maxExtra: 6, pricePerExtra: 100 },
      tickets: { included: 10, maxExtra: 10, pricePerExtra: 20 },
      delays: [
        { label: 'Accéléré (3 semaines)', days: '21', price: 8000 },
        { label: 'Standard (1 à 3 mois)', days: '30-90', price: 7000, isDefault: true },
        { label: 'Étendu (3 mois ou plus)', days: '+90', price: 9000 },
      ],
      highlight: false,
    },
  ];

  tarifs: QuoteOffer[] = [
    { type: 'Site vitrine', prix: 120, unit: 'jour', joursDefault: 5 },
    { type: 'Site e-commerce', prix: 300, unit: 'jour', joursDefault: 7 },
    { type: 'Application web', prix: 400, unit: 'jour', joursDefault: 10},
    { type: 'Application mobile', prix: 3000, unit: 'range', rangeMin: 2000, rangeMax: 7000, 
      rangeOptions: [
        {
          id: 'platform',
          label: 'Plateforme',
          type: 'select',
          defaultChoiceIndex: 0,
          choices: [
            { label: '1 plateforme (iOS ou Android)', price: 0 },
            { label: 'iOS + Android (cross-platform)', price: 1650 },
          ],
        },
        { id: 'screens', label: 'Écrans supplémentaires (5 inclus)', type: 'stepper', unitPrice: 90, max: 15 },
        { id: 'auth', label: 'Authentification (email / réseaux sociaux)', type: 'checkbox', price: 100 },
        { id: 'push', label: 'Notifications push', type: 'checkbox', price: 200 },
        { id: 'payment', label: 'Paiement in-app', type: 'checkbox', price: 300 },
        { id: 'offline', label: 'Mode hors-ligne (synchronisation locale)', type: 'checkbox', price: 400 },
        { id: 'backend', label: 'Backend / API dédié', type: 'checkbox', price: 1000 },
        {
          id: 'design',
          label: 'Design',
          type: 'select',
          defaultChoiceIndex: 0,
          choices: [
            { label: 'Maquette simple', price: 0 },
            { label: 'UX/UI sur-mesure', price: 900 },
          ],
        },
      ], },
    { type: 'Site no-code', prix: 500, unit: 'flat' },
    { type: 'Refonte Backend', prix: 600, unit: 'range', rangeMin: 300, rangeMax: 1000,
      rangeOptions: [
        { id: 'optim', label: 'Optimisation des requêtes existantes', type: 'checkbox', price: 100 },
        { id: 'endpoints', label: 'Endpoints API à refondre', type: 'stepper', unitPrice: 20, max: 10 },
        { id: 'migration', label: 'Migration de base de données', type: 'checkbox', price: 200 },
        { id: 'secu', label: 'Sécurisation (auth, rate limiting, validation)', type: 'checkbox', price: 200 },
      ],
     },
    { type: 'Refonte Frontend', prix: 3800, unit: 'range', rangeMin: 900, rangeMax: 4000,
      rangeOptions: [
        { id: 'pages', label: 'Pages à refondre (3 incluses)', type: 'stepper', unitPrice: 90, max: 15 },
        { id: 'framework', label: 'Migration vers un framework moderne (React / Next.js / Angular)', type: 'checkbox', price: 700 },
        { id: 'uxui', label: 'Refonte complète UX/UI (pas uniquement visuelle)', type: 'checkbox', price: 600 },
        { id: 'responsive', label: 'Responsive mobile complet', type: 'checkbox', price: 150 },
        { id: 'designsystem', label: 'Design system / composants réutilisables', type: 'checkbox', price: 300 },
      ],
     },
    { type: 'Refonte Fullstack', prix: 4500, unit: 'range', rangeMin: 1000, rangeMax: 5000,
      rangeOptions: [
        { id: 'pages', label: 'Pages à refondre (5 incluses)', type: 'stepper', unitPrice: 100, max: 20 },
        { id: 'endpoints', label: 'Endpoints API à refondre (5 inclus)', type: 'stepper', unitPrice: 40, max: 20 },
        { id: 'migration', label: 'Migration de base de données', type: 'checkbox', price: 300 },
        { id: 'auth', label: 'Authentification complète (refaite)', type: 'checkbox', price: 400 },
        { id: 'infra', label: 'Infrastructure / déploiement (CI/CD, hébergement)', type: 'checkbox', price: 500 },
      ],
     },
    { type: 'Maintenance - Ticket unique', prix: 40, unit: 'flat' },
    { type: 'Maintenance - Pack 5 tickets', prix: 150, unit: 'flat' },
    { type: 'Maintenance - Pack 10 tickets', prix: 300, unit: 'flat' },
    { type: 'Maintenance - par mois', prix: 150, unit: 'custom', rangeMin: 150 },
    { type: 'NovaERP (logiciel de gestion)', prix: 600, unit: 'custom', rangeMin: 1600,
      baseDescription:
        'Socle : authentification et rôles/permissions, gestion des contacts (clients, fournisseurs), tableau de bord, paramètres de la société, export CSV/PDF.',
      rangeOptions: [
        // ---- Relation client ----
        { id: 'crm', group: 'Relation client', label: 'CRM (pipeline, opportunités, suivi des clients)', type: 'checkbox', price: 100 },
        { id: 'ventes', group: 'Relation client', label: 'Ventes (devis, commandes, bons de livraison)', type: 'checkbox', price: 600 },
        { id: 'mail', group: 'Relation client', label: 'Mail (envoi depuis l’app, modèles, historique des échanges)', type: 'checkbox', price: 200 },
        { id: 'helpdesk', group: 'Relation client', label: 'Support / Helpdesk (tickets clients)', type: 'checkbox', price: 500 },
        // ---- Finance ----
        { id: 'facturation', group: 'Finance', label: 'Facturation (factures, avoirs, paiements, relances)', type: 'checkbox', price: 100 },
        { id: 'compta', group: 'Finance', label: 'Comptabilité (plan comptable, écritures, TVA, rapprochement bancaire)', type: 'checkbox', price: 700 },
        { id: 'decision', group: 'Finance', label: 'Aide à la décision (rapports avancés, KPI)', type: 'checkbox', price: 400 },
        // ---- Opérations ----
        { id: 'achats', group: 'Opérations', label: 'Achats (fournisseurs, bons de commande)', type: 'checkbox', price: 600 },
        { id: 'stock', group: 'Opérations', label: 'Stock / Inventaire (entrepôts, mouvements, alertes de seuil)', type: 'checkbox', price: 100 },
        { id: 'ecommerce', group: 'Opérations', label: 'E-commerce (boutique en ligne connectée au stock et à la facturation)', type: 'checkbox', price: 500 },
        // ---- Équipe ----
        { id: 'rh', group: 'Équipe', label: 'Ressources humaines (employés, congés, notes de frais)', type: 'checkbox', price: 100 },
        { id: 'projets', group: 'Équipe', label: 'Projets & tâches (kanban, suivi du temps)', type: 'checkbox', price: 100 },
        { id: 'agenda', group: 'Équipe', label: 'Agenda / Calendrier partagé', type: 'checkbox', price: 300 },
        { id: 'documents', group: 'Équipe', label: 'Documents (stockage et classement des fichiers)', type: 'checkbox', price: 100 },
        // ---- Déploiement & accompagnement ----
        {
          id: 'deploiement',
          group: 'Déploiement & accompagnement',
          label: 'Mode de livraison',
          type: 'select',
          defaultChoiceIndex: 0,
          choices: [
            { label: 'Application web (hébergement client)', price: 0 },
            { label: 'Application desktop Electron (installateur Windows / macOS)', price: 300 },
            { label: 'Web + desktop Electron', price: 500 },
          ],
        },
        { id: 'multisociete', group: 'Déploiement & accompagnement', label: 'Multi-sociétés (plusieurs entités dans la même instance)', type: 'checkbox', price: 300 },
        { id: 'migration', group: 'Déploiement & accompagnement', label: 'Import / migration des données existantes', type: 'checkbox', price: 500 },
        { id: 'formation', group: 'Déploiement & accompagnement', label: 'Formation des utilisateurs (demi-journées)', type: 'stepper', unitPrice: 50, max: 6 },
      ],
     },
  ];

  constructor(private modalService: NgbModal, private seo: SeoService, config: NgbCollapseConfig) {
    config.animation = true
  }

  ngOnInit(): void {
    this.seo.update({
      title: 'Tarifs - Portfolio de Jester CESAR',
      description: 'Découvrez mes tarifs pour la création de sites web, applications et services numériques. Des formules adaptées à vos besoins.',
    });
  }

  openInvoiceModal(item: QuoteOffer) {
    const modalOptions: NgbModalOptions = {
      size: 'xl',
      backdrop: 'static',
      keyboard: true,
      centered: true
    }

    const modalRef = this.modalService.open(InvoiceModalComponent, modalOptions);
    modalRef.componentInstance.offer = item;
    modalRef.componentInstance.provider = {
      company: 'Jester CESAR',
      addressLine1: '1O rue de Varennes',
      addressLine2: '95190 GOUSSAINVILLE',
      phone: '06 04 52 32 70',
      siret: '992 596 338 00010',
      email: 'jester.csr@gmail.com',
    };
  }

  openFormuleModal(formule: (QuoteOffer & { titre: string })) {
    this.openInvoiceModal(formule);
  }

  getAnimation(index: number) {
    const animations = [
      'animate__fadeInLeft',
      'animate__fadeInUp',
      'animate__fadeInRight',
    ];
    return animations[index % animations.length];
  }
}
