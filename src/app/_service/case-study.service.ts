import { Injectable } from '@angular/core';
import { CaseStudy } from '../_models/CaseStudy';

@Injectable({
  providedIn: 'root',
})
export class CaseStudyService {
  case_studies: CaseStudy[] = [
    {
      slug: 'anime-one',
      projectId: 5,
      titre: 'AnimeONE',
      accroche:
        "Une plateforme de streaming d'animés avec comptes, publications et boutique.",
      role: 'Conception et développement',
      periode: '2024',
      contexte:
        "Projet final de la formation Concepteur Développeur d'Applications. Il fallait concevoir une application complète, de la modélisation des données à la mise en ligne, qui démontre la maîtrise d'un cycle de développement entier.",
      objectifs: [
        'Proposer un catalogue de films, séries et lectures en ligne',
        'Gérer des comptes utilisateurs et leurs publications',
        'Intégrer une partie vente de produits',
        'Combiner une base SQL et une base NoSQL selon la nature des données',
      ],
      solution:
        "Application Next.js reposant sur deux bases de données : le SQL pour les données structurées et relationnelles, le NoSQL pour les contenus plus souples. L'interface est responsive et déployée sur Vercel.",
      fonctionnalites: [
        'Streaming de films, séries et lecture en ligne',
        "Gestion des utilisateurs et des postes d'utilisateurs",
        'Plateforme de vente',
        'Architecture à deux bases de données (SQL et NoSQL)',
      ],
      stack: [
        { categorie: 'Front', items: ['Next.js', 'React', 'Tailwind CSS'] },
        { categorie: 'Back', items: ['Node.js'] },
        { categorie: 'Données', items: ['SQL', 'NoSQL'] },
        { categorie: 'Déploiement', items: ['Vercel'] },
      ],
      liens: [
        { label: 'Voir le site', url: 'https://anime-one-project.vercel.app' },
      ],
    },
    {
      slug: 'nova-erp',
      projectId: 11,
      titre: 'Nova ERP',
      accroche:
        'Un ERP de bureau couvrant RH, comptabilité, vente et approvisionnement.',
      role: 'Conception et développement',
      periode: '2025',
      contexte:
        "Un ERP centralise les processus d'une entreprise dans un seul outil. L'objectif était de construire une application de ce type, dans l'esprit d'Odoo, avec des modules qui s'activent selon les besoins.",
      objectifs: [
        'Couvrir les fonctions clés : ressources humaines, comptabilité et finances, aide à la décision',
        "Gérer la vente, la distribution, l'approvisionnement et le e-commerce",
        "Rendre l'application utilisable comme un vrai logiciel de bureau",
      ],
      solution:
        'Application Next.js en TypeScript, organisée en modules, puis packagée avec Electron pour être installée comme une application de bureau.',
      fonctionnalites: [
        'Ressources humaines',
        'Gestion comptable et financière',
        'Aide à la décision',
        'Vente, distribution et approvisionnement',
        'Commerce électronique',
      ],
      stack: [
        {
          categorie: 'Front',
          items: ['Next.js', 'TypeScript', 'Tailwind CSS'],
        },
        { categorie: 'Desktop', items: ['Electron'] },
      ],
      liens: [],
    },
    {
      slug: 'association-saint-raphael',
      projectId: 6,
      titre: "Site de l'association Saint-Raphaël",
      accroche:
        'Un outil simple pour suivre les dons, les bénéficiaires et les membres.',
      role: 'Conception et développement',
      periode: '2024 – 2025 (en cours)',
      contexte:
        "L'association Saint-Raphaël avait besoin de faciliter la gestion de ses dons, de ses bénéficiaires et de ses membres, sans outil dédié.",
      objectifs: [
        'Centraliser le suivi des dons',
        'Tenir à jour la liste des bénéficiaires et des membres',
        'Offrir une interface compréhensible par des non-techniciens',
      ],
      solution:
        'Site web Next.js avec un espace de gestion pour les dons, les bénéficiaires et les membres.',
      fonctionnalites: [
        'Gestion des dons',
        'Gestion des bénéficiaires',
        'Gestion des membres',
      ],
      stack: [
        { categorie: 'Front', items: ['Next.js', 'React', 'Tailwind CSS'] },
        { categorie: 'Back', items: ['Node.js'] },
      ],
      liens: [],
    },
    {
      slug: 'e-commerce',
      projectId: 4,
      titre: 'E-commerce',
      accroche: "Une boutique en ligne complète, de React jusqu'à Spring Boot.",
      role: 'Conception et développement',
      periode: '2024',
      contexte:
        "Exercice de la formation Concepteur Développeur d'Applications : réaliser une application de vente de produits avec un front et une API séparés.",
      objectifs: [
        "Mettre en place un catalogue et un parcours d'achat",
        'Séparer clairement le front (React) et le back (Spring Boot)',
      ],
      solution:
        'Front React qui consomme une API Spring Boot, avec le code disponible sur GitHub.',
      fonctionnalites: ['Catalogue de produits', 'Vente de produits en ligne'],
      stack: [
        { categorie: 'Front', items: ['React', 'JavaScript'] },
        { categorie: 'Back', items: ['Spring Boot'] },
      ],
      liens: [
        { label: 'Code source', url: 'https://github.com/jestercsr/ecommerce' },
      ],
    },
    {
      slug: 'portfolio',
      projectId: 7,
      titre: 'Ce portfolio',
      accroche:
        'Un site personnel pensé comme une vitrine freelance, avec devis en ligne.',
      role: 'Conception, design et développement',
      periode: '2025 – 2026',
      contexte:
        "Mon portfolio devait présenter mes projets, mes compétences et mes tarifs, et permettre à un client de demander un devis sans me contacter d'abord.",
      objectifs: [
        'Présenter les projets et le parcours',
        'Afficher des tarifs clairs avec un devis personnalisable',
        'Offrir un espace privé pour suivre les retours des visiteurs',
      ],
      solution:
        "Application Angular, avec un générateur de devis modulable, un formulaire d'avis, et un espace privé protégé par authentification (mot de passe oublié inclus) sur des fonctions serverless Vercel et MongoDB.",
      fonctionnalites: [
        'Générateur de devis modulable avec promotions',
        'Page CV et carte de visite virtuelle',
        'Formulaire de retour visiteur et dashboard privé',
        'Authentification avec réinitialisation du mot de passe par e-mail',
      ],
      stack: [
        { categorie: 'Front', items: ['Angular', 'TypeScript', 'Bootstrap'] },
        {
          categorie: 'Back',
          items: ['Fonctions serverless Vercel', 'MongoDB'],
        },
        { categorie: 'Déploiement', items: ['Vercel'] },
      ],
      liens: [
        {
          label: 'Voir le site',
          url: 'https://portfolio-jester-cesar.vercel.app',
        },
      ],
    },
  ];

  constructor() {}

  GetCaseStudies() {
    return [...this.case_studies].sort((a, b) => b.slug.localeCompare(a.slug));
  }
  GetCaseStudiesById(id: number): CaseStudy {
    let caseStudy = this.case_studies.find(
      (caseStudy) => caseStudy.projectId === id,
    );
    if (caseStudy == undefined) {
      throw new TypeError("Aucune étude de cas trouvée avec l'id " + id);
    }
    return caseStudy;
  }

  GetLastCaseStudies() {
    return this.case_studies.reduce((prev, current) =>
      prev.projectId > current.projectId ? prev : current,
    );
  }
}
