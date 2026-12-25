import { Component, Input } from '@angular/core';
import { Project } from '../_models/Project';
import { NgFor, NgIf } from '@angular/common';

const TAG_LABELS: Record<string, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  java: 'Java',
  cplusplus: 'C++',
  html: 'HTML',
  css: 'CSS',
  python: 'Python',
  php: 'PHP',
  mysql: 'MySQL',
  mongodb: 'MongoDB',
  react: 'React',
  angular: 'Angular',
  nodejs: 'Node.js',
  nextjs: 'Next.js',
  tailwindcss: 'Tailwind CSS',
  bootstrap: 'Bootstrap',
  spring: 'Spring',
};

@Component({
  selector: 'app-cv-modal',
  imports: [NgFor, NgIf],
  templateUrl: './cv-modal.component.html',
  styleUrl: './cv-modal.component.css'
})
export class CvModalComponent {

  @Input() project = {} as Project

  get year(): string {
    const match = /\s-\s([\d\s/]+)$/.exec(this.project.titre ?? '');
    return match ? match[1].trim() : '';
  }

  tagLabel(tag: unknown): string {
    const raw = String(tag);
    return TAG_LABELS[raw.toLowerCase()] ?? raw;
  }
}
