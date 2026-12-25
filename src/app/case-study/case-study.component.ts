import { Component, OnInit } from '@angular/core';
import { CaseStudy } from '../_models/CaseStudy';
import { CaseStudyService } from '../_service/case-study.service';
import { SeoService } from '../_service/seo.service';
import { ProjectsService } from '../_service/projects.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-case-study',
  templateUrl: './case-study.component.html',
  styleUrl: './case-study.component.css',
  imports: [NgIf, NgFor, RouterLink],
  standalone: true,
})
export class CaseStudyComponent implements OnInit {
  study!: CaseStudy;
  images: string[] = [];
  previous?: CaseStudy;
  next?: CaseStudy;

  constructor(
    private caseStudyService: CaseStudyService,
    private seo: SeoService,
    private projectsService: ProjectsService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.load(params.get('slug')));
  }

  private load(slug: string | null): void {
    const studies = this.caseStudyService.case_studies;
    const index = studies.findIndex((s) => s.slug === slug);
    if (index === -1) {
      this.router.navigate(['/404'], { skipLocationChange: true });
      return;
    }

    this.study = studies[index];
    this.previous = studies[index - 1];
    this.next = studies[index + 1];

    const project = this.projectsService.projects.find(
      (p) => p.id === this.study.projectId,
    );
    this.images = project?.image ?? [];

    this.seo.update({
      title: `${this.study.titre} : étude de cas - Portfolio de Jester CESAR`,
      description: `${this.study.accroche} ${this.study.periode}.`,
      path: `/portfolio/${this.study.slug}`,
      image: this.images[0],
      type: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: this.study.titre,
        description: this.study.accroche,
        author: { '@type': 'Person', name: 'Jester CESAR' },
      },
    });

    window.scrollTo({ top: 0 });
  }
}
