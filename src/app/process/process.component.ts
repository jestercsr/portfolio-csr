import { NgFor } from '@angular/common';
import { Component } from '@angular/core';

interface Step {
  titre: string;
  texte: string;
}

@Component({
  selector: 'app-process',
  imports: [NgFor],
  templateUrl: './process.component.html',
  styleUrl: './process.component.css',
  standalone: true
})
export class ProcessComponent {
  readonly steps: Step[] = [
   {
      titre: 'Cadrage',
      texte: "On échange sur votre besoin, vos utilisateurs et vos contraintes. Je reformule pour m'assurer que nous parlons de la même chose."
    },
    {
      titre: 'Devis',
      texte: "Vous composez votre devis avec le simulateur (pages, tickets de maintenance, délais) ou je le prépare sur mesure. Le prix est détaillé ligne par ligne."
    },
    {
      titre: 'Validation',
      texte: "Une fois le devis accepté, on fixe le périmètre, le calendrier et les modalités de paiement avant de commencer."
    },
    {
      titre: 'Développement',
      texte: "Je construis par étapes et je vous montre l'avancement régulièrement, pour corriger le cap tôt plutôt que tard."
    },
    {
      titre: 'Recette',
      texte: "Vous testez, je corrige. On ajuste jusqu'à ce que le résultat corresponde à ce qui a été validé."
    },
    {
      titre: 'Mise en ligne et suivi',
      texte: "Je déploie le site, puis je reste disponible via les tickets de maintenance prévus dans votre formule."
    }
  ];
}
