import { Component, OnInit } from '@angular/core';
import { NgbCarousel, NgbModal, NgbSlide } from '@ng-bootstrap/ng-bootstrap';
import { Project } from '../_models/Project';
import { NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { SafePipe } from '../pipes/safe.pipe';
import { GithubCodeService } from '../_service/github-code.service';
import { highlight, languageLabel, Token } from '../_models/CodeHighlight';

@Component({
  selector: 'app-project-modal',
  imports: [NgbCarousel, NgbSlide, NgFor, NgIf, SafePipe, NgTemplateOutlet],
  templateUrl: './project-modal.component.html',
  styleUrls: ['./project-modal.component.css', '../styles/vscode-theme.css'],
  standalone: true
})
export class ProjectModalComponent implements OnInit {
  project = {} as Project;
  activeTab: 'preview' | 'code' = 'preview';
  files: any[] = [];
  selectedFile: any;
  fileContent = '';
  fileTree: any[] = [];

  lines: Token[][] = [];
  languageName = '';
  activeLine = 1;
  isLoadingFile = false;
  treeError = '';
  fileError = '';
  copied = false;

  constructor(public activeModal: NgbModal, private github: GithubCodeService) {}

  ngOnInit() {
    if (this.isGame() && this.project.projectLink) {
      this.loadRepo();
    }
  }

  isGame(): boolean {
    return this.project.type === 'game';
  }

  getGameUrl(): string {
    return this.project.gameUrl || '';
  }

  private loadRepo() {
    const [owner, repo] = this.extractRepoInfo();

    this.github.getRepoTree(owner, repo).subscribe({
      next: res => {
        const blobs = (res.tree ?? []).filter(
          (f: any) =>
            f.type === 'blob' &&
            /\.(ts|tsx|js|jsx|html|css|json)$/.test(f.path)
        );

        this.fileTree = this.buildFileTree(blobs);
        const firstFile = this.findFirstFile(this.fileTree);
        if (firstFile) {
          this.selectFile(firstFile);
        }
      },
      error: () => {
        this.treeError = 'Impossible de charger les fichiers du projet.';
      }
    });
  }

  private buildFileTree(files: any[]) {
    const root: any[] = [];

    files.forEach(file => {
      const parts = file.path.split('/');
      let currentLevel = root;

      parts.forEach((part: string, index: number) => {
        let existing = currentLevel.find(n => n.name === part);

        if (!existing) {
          existing = {
            name: part,
            path: parts.slice(0, index + 1).join('/'),
            type: index === parts.length - 1 ? 'file' : 'folder',
            icon:
              index === parts.length - 1
                ? this.getFileIcon(part)
                : 'bi-folder',
            expanded: index === 0,
            children: []
          };
          currentLevel.push(existing);
        }

        currentLevel = existing.children;
      });
    });

    return this.sortTree(root);
  }

  private sortTree(nodes: any[]): any[] {
    return nodes
      .sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'folder' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      })
      .map(node => ({
        ...node,
        children: node.children ? this.sortTree(node.children) : []
      }));
  }

  toggleFolder(node: any) {
    node.expanded = !node.expanded;
  }

  private findFirstFile(nodes: any[]): any {
    for (const node of nodes) {
      if (node.type === 'file') return node;
      if (node.children?.length) {
        const found = this.findFirstFile(node.children);
        if (found) return found;
      }
    }
    return null;
  }

  FILE_ICON_RULES = [
    // CONFIG
    { match: 'tsconfig', icon: 'material-icon-theme:tsconfig' },
    { match: 'jsconfig', icon: 'material-icon-theme:jsconfig' },
    { match: 'package', icon: 'vscode-icons:file-type-node' },
    { match: 'vite', icon: 'material-icon-theme:vite' },
    { match: 'tailwind', icon: 'material-icon-theme:tailwindcss' },
    { match: 'eslint', icon: 'material-icon-theme:eslint' },
    { match: 'angular', icon: 'material-icon-theme:angular' },
    { match: 'vercel', icon: 'material-icon-theme:vercel' },

    // REACT
    { match: '.tsx', icon: 'material-icon-theme:react-ts' },
    { match: '.jsx', icon: 'material-icon-theme:react' },

    // LANGAGES
    { match: '.ts', icon: 'vscode-icons:file-type-typescript-official' },
    { match: '.js', icon: 'material-icon-theme:javascript' },
    { match: '.html', icon: 'vscode-icons:file-type-html' },
    { match: '.css', icon: 'vscode-icons:file-type-css' },
    { match: '.scss', icon: 'vscode-icons:file-type-scss2' },

    // DOC
    { match: 'readme', icon: 'material-icon-theme:readme' },

    // DATA
    { match: '.json', icon: 'material-icon-theme:json' },
    { match: 'routes', icon: 'material-icon-theme:routing' }
  ];

  FOLDER_ICON_RULES = [
    { match: 'src', icon: 'material-icon-theme:folder-src' },
    { match: 'app', icon: 'material-icon-theme:folder-app' },
    { match: 'components', icon: 'material-icon-theme:folder-components' },
    { match: 'assets', icon: 'material-icon-theme:folder-assets' },
    { match: 'public', icon: 'material-icon-theme:folder-public' },
    { match: 'styles', icon: 'material-icon-theme:folder-styles' },
    { match: 'server', icon: 'material-icon-theme:folder-server' },
    { match: 'node_modules', icon: 'material-icon-theme:folder-node' },
  ];

  getFileIcon(fileName: string, isFolder = false) {
    if (isFolder) {
      const folderName = fileName.toLowerCase();
      for (const rule of this.FOLDER_ICON_RULES) {
        if (rule.match && folderName.includes(rule.match)) {
          return { icon: rule.icon };
        }
      }
      return { icon: 'material-icon-theme:folder' };
    }
    const ext = fileName.toLowerCase();

    for (const rule of this.FILE_ICON_RULES) {
      if (ext.includes(rule.match)) {
        return { icon: rule.icon };
      }
    }

    return { icon: 'material-icon-theme:document' };
  }

  selectFile(file: any) {
    this.selectedFile = file;
    this.isLoadingFile = true;
    this.fileError = '';
    const [owner, repo] = this.extractRepoInfo();

    this.github.getFileContent(owner, repo, file.path).subscribe({
      next: res => {
        this.fileContent = this.decodeBase64(res.content ?? '');
        this.lines = highlight(this.fileContent, file.name);
        this.languageName = languageLabel(file.name);
        this.activeLine = 1;
        this.isLoadingFile = false;
      },
      error: () => {
        this.isLoadingFile = false;
        this.fileError = 'Impossible de charger ce fichier.';
      }
    });
  }

  private decodeBase64(b64: string): string {
    const binary = atob(b64.replace(/\s/g, ''));
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  }

  get breadcrumb(): string[] {
    return this.selectedFile ? this.selectedFile.path.split('/') : [];
  }

  setActiveLine(n: number) {
    this.activeLine = n;
  }

  async copyCode() {
    try {
      await navigator.clipboard.writeText(this.fileContent);
      this.copied = true;
      setTimeout(() => (this.copied = false), 1600);
    } catch {}
  }

  trackByIndex(index: number) {
    return index;
  }

  private extractRepoInfo(): [string, string] {
    const parts = this.project.projectLink.split('/');
    return [parts[3], parts[4]];
  }
}
