import { NgFor } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { SeoService } from '../_service/seo.service';

export interface FaqItem {
  question: string;
  reponse: string;
}

@Component({
  selector: 'app-faq',
  imports: [NgFor],
  standalone: true,
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css'
})
export class FaqComponent implements OnDestroy, OnInit {
  readonly items: FaqItem[] = [
    {
      question: 'Comment le prix de mon devis est-il calculé ?',
      reponse: "Chaque formule part d'un prix de base. Le simulateur ajoute ou retire des montants selon vos choix : nombre de pages, nombre de tickets de maintenance, délai de livraison. Le détail s'affiche en direct, ligne par ligne."
    },
    {
      question: 'Certains tarifs sont des fourchettes. Pourquoi ?',
      reponse: "Pour une application mobile, une refonte ou un ERP, le coût dépend fortement du périmètre. Le simulateur propose des options propres à chaque type de prestation, et le total se précise à mesure que vous les choisissez."
    },
    {
      question: 'Qui peut bénéficier d\'une promotion ?',
      reponse: "Les nouveaux clients, les micro-entreprises et les associations peuvent obtenir une remise, applicable à toutes les offres (formules et tarifs de base). Vous la sélectionnez directement dans le simulateur."
    },
    {
      question: "Qu'est-ce qu'un ticket de maintenance ?",
      reponse: "C'est une demande de correction ou d'évolution mineure traitée après la livraison. Le nombre de tickets inclus dépend de votre formule, et vous pouvez en ajouter dans le simulateur."
    },
    {
      question: 'Peut-on raccourcir ou allonger les délais ?',
      reponse: "Oui. Un délai plus court demande de réorganiser mon planning et augmente le prix ; un délai plus souple peut le réduire. L'effet est visible immédiatement dans le simulateur."
    },
    {
      question: 'Puis-je modifier mon devis après l\'avoir généré ?',
      reponse: "Tant qu'il n'est pas validé, oui : on peut ajuster les options, le périmètre ou les délais. Une fois validé, les modifications passent par un avenant."
    },
    {
      question: 'Comment se déroule le paiement ?',
      reponse: "Les modalités (acompte, échéances, moyens de paiement) sont indiquées dans le devis avant tout engagement."
    },
    {
      question: 'Que faire si mon besoin ne rentre dans aucune formule ?',
      reponse: "Décrivez-moi votre projet via le formulaire de contact : je prépare un devis sur mesure."
    }
  ];

  constructor(private seo: SeoService) {}

  ngOnInit(): void {
    this.seo.update({
      title: 'FAQ - Portfolio de Jester CESAR',
      description: 'Vous avez des questions sur mes services, mes tarifs ou mes délais ? Consultez ma FAQ pour obtenir des réponses claires et détaillées.'
    });
    this.seo.addJsonLd('faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.items.map((i) => ({
        '@type': 'Question',
        name: i.question,
        acceptedAnswer: { '@type': 'Answer', text: i.reponse }
      }))
    });
  }

  ngOnDestroy(): void {
    this.seo.removeJsonLd('faq');
  }
}
