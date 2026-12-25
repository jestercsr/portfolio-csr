import { Component, OnInit } from '@angular/core';
import { NgFor } from '@angular/common';
import { SeoService } from '../_service/seo.service';

interface DataRow {
  source: string;
  donnees: string;
  finalite: string;
  base: string;
  duree: string;
}

@Component({
  selector: 'app-confidentialite',
  standalone: true,
  imports: [NgFor],
  templateUrl: './confidentialite.component.html',
  styleUrl: './confidentialite.component.css'
})
export class ConfidentialiteComponent implements OnInit {
  readonly lastUpdate = '30 novembre 2026';
  readonly contactEmail = 'jester.csr@gmail.com';

  // Durées de conservation : à valider par vous (propositions courantes, pas une obligation légale unique).
  readonly rows: DataRow[] = [
    {
      source: 'Formulaire de contact',
      donnees: 'Nom, adresse e-mail, objet, message',
      finalite: 'Répondre à votre demande',
      base: 'Mesures précontractuelles / intérêt légitime',
      duree: '3 ans après le dernier échange'
    },
    {
      source: 'Demande de devis',
      donnees: 'Les informations saisies dans le simulateur (prestation, options, coordonnées)',
      finalite: 'Établir et suivre votre devis',
      base: 'Mesures précontractuelles',
      duree: '3 ans, ou durée légale de conservation des pièces commerciales en cas de contrat'
    },
    {
      source: 'Formulaire d’avis (bug, suggestion, compliment)',
      donnees: 'Type, titre, message, note, e-mail (facultatif), page concernée, adresse IP, navigateur',
      finalite: 'Améliorer le site, traiter les retours, prévenir les abus',
      base: 'Intérêt légitime (amélioration et sécurité du site)',
      duree: '12 mois (l’adresse IP n’est pas utilisée au-delà de la lutte contre les abus)'
    },
    {
      source: 'Compte de l’espace privé',
      donnees: 'Nom, adresse e-mail, mot de passe (stocké sous forme chiffrée irréversible), dates de création et de modification',
      finalite: 'Accéder à l’espace de gestion',
      base: 'Exécution du service',
      duree: 'Tant que le compte existe'
    },
    {
      source: 'Réinitialisation du mot de passe',
      donnees: 'Empreinte du lien de réinitialisation, date de la demande, nombre de tentatives',
      finalite: 'Sécuriser la récupération de votre compte',
      base: 'Intérêt légitime (sécurité)',
      duree: '30 minutes maximum, puis suppression automatique'
    }
  ];

  constructor(private seo: SeoService) {}

  ngOnInit(): void {
    this.seo.update({
      title: 'Politique de confidentialité - Portfolio de Jester CESAR',
      description: 'Quelles données personnelles sont collectées sur ce site, pourquoi, combien de temps, et comment exercer vos droits.',
      path: '/confidentialite'
    });
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  readonly sections = [
    { id: 'responsable', label: 'Responsable du traitement' },
    { id: 'donnees', label: 'Données collectées' },
    { id: 'destinataires', label: 'Destinataires et hébergement' },
    { id: 'stockage', label: 'Cookies et stockage local' },
    { id: 'securite', label: 'Sécurité' },
    { id: 'droits', label: 'Vos droits' },
    { id: 'modifications', label: 'Modifications' }
  ];
}