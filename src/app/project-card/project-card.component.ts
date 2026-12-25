import { Component, Input } from '@angular/core';
import { Project } from '../_models/Project';
import { NgFor, NgIf } from '@angular/common';
import {
  NgbModal,
  NgbModalModule,
  NgbModalOptions,
} from '@ng-bootstrap/ng-bootstrap';
import { ProjectModalComponent } from '../project-modal/project-modal.component';
import { CaseStudyService } from '../_service/case-study.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-project-card',
  imports: [NgFor, NgbModalModule, NgIf, RouterLink],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.css',
})
export class ProjectCardComponent {
  @Input() project = {} as Project;

  constructor(
    private modalService: NgbModal,
    private caseStudyService: CaseStudyService,
  ) {}

  OpenProjectModal(project: Project) {
    const modalOptions: NgbModalOptions = {
      size: 'lg',
      keyboard: false,
    };
    const modalRef = this.modalService.open(
      ProjectModalComponent,
      modalOptions,
    );
    modalRef.componentInstance.project = project;
  }

  get studySlug() {
    return this.caseStudyService.case_studies.find(
      (s) => s.projectId === this.project.id,
    )?.slug;
  }
}
