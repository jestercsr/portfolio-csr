import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeoService } from '../_service/seo.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.css'
})
export class NotFoundComponent implements OnInit {
  constructor(private seo: SeoService, private router: Router) {}

  ngOnInit(): void {
    this.seo.update({
      title: 'Page introuvable',
      description: "Cette page n'existe pas ou a été déplacée.",
      noindex: true
    });
  }

  get path(): string {
    return this.router.url.split('?')[0];
  }
}