import { Component, OnInit } from '@angular/core';
import { Templates } from '../_models/Templates';
import { TemplatesService } from '../_service/templates.service';
import { NgFor } from '@angular/common';
import { NgbCollapseConfig, NgbCollapseModule, NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { TemplateModalComponent } from '../template-modal/template-modal.component';
import { SeoService } from '../_service/seo.service';

@Component({
  selector: 'app-template',
  imports: [NgFor, NgbCollapseModule],
  templateUrl: './template.component.html',
  styleUrl: './template.component.css'
})
export class TemplateComponent implements OnInit {
  templates = {} as Templates[];

  constructor(private templatesService: TemplatesService, private seo: SeoService, config: NgbCollapseConfig, private modalService: NgbModal) {
    config.animation = true
  }

  ngOnInit(): void {
    this.templates = this.templatesService.templates;
    this.seo.update({
      title: 'Templates - Portfolio de Jester CESAR',
      description: 'Découvrez mes templates de projets web, avec des designs modernes et des fonctionnalités avancées.',
    });
  }

  OpenProjectModal(template: Templates) {
      const modalOptions: NgbModalOptions = {
        size: 'lg',
        keyboard: false
        
      }
      const modalRef = this.modalService.open(TemplateModalComponent, modalOptions);
      modalRef.componentInstance.template = template;
    }

}
