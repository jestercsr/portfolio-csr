import { NgFor } from '@angular/common';
import { Component, OnInit, Renderer2 } from '@angular/core';
import { Project } from '../_models/Project';
import { CvModalComponent } from "../cv-modal/cv-modal.component";
import { ProjectsService } from '../_service/projects.service';
import { CvFormationsComponent } from '../cv-formations/cv-formations.component';
import { FormationService } from '../_service/formation.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapDownload } from '@ng-icons/bootstrap-icons';
import { Formation } from '../_models/Formation';
import { SeoService } from '../_service/seo.service';

@Component({
  selector: 'app-cv',
  imports: [NgIcon, CvModalComponent, CvFormationsComponent, NgFor, CvModalComponent],
  templateUrl: './cv.component.html',
  styleUrl: './cv.component.css',
  providers: [provideIcons({ bootstrapDownload })]
})
export class CvComponent implements OnInit {
  projects: Project[] = [];
  formations: Formation[] = [];

  languages = [
    'Java',
    'C',
    'C++',
    'Python',
    'HTML5',
    'CSS3',
    'JavaScript',
    'TypeScript',
    'Angular',
    'Node.js',
    'React',
    'Next.js',
    'React Native',
    'PHP',
  ];

  tools = [
    'Git',
    'GitHub',
    'VS Code',
    'Figma',
    'IntelliJ',
    'Eclipse',
    'Postman',
    'Docker',
    'Trello',
    'Jira',
    'MySQL',
    'NoSQL',
    'API',
    'UML',
  ];

  spokenLanguages = [
    { name: 'Français', level: 'Natif' },
    { name: 'Anglais', level: 'C1' },
    { name: 'Espagnol', level: 'B1' },
  ];

  softSkills = [
    'Autonomie',
    'Gestion de projets',
    'Créativité',
    'Travail en équipe',
    'Organisation',
  ];

  interests = [
    'Dessin',
    'Jeux vidéos (EA FC, UFC, WWE 2K, GTA, Tekken...)',
    'Mangas (Naruto, DBZ, One Piece, Demon Slayer...)',
    'Musculation',
    'Football',
  ];

  constructor(private seo: SeoService, private renderer: Renderer2, private projectsService: ProjectsService, private formationsService: FormationService) {}

  ngOnInit(): void {
    this.projects = this.projectsService.GetProjects();
    this.formations = this.formationsService.GetFormations();
    this.seo.update({
      title: 'CV - Portfolio de Jester CESAR',
      description: 'Curriculum Vitae de Jester CESAR, développeur web et mobile.',
      noindex: false
    });
  }

  DownloadFile(){
    const link = this.renderer.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '/cv-jester-cesar.pdf');
    link.setAttribute('download', 'cv-jester-cesar.pdf');
    link.click();
    link.remove();
  }
}
