import { Component, ElementRef, OnInit, Renderer2, AfterViewInit, OnDestroy } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ProjectsService } from '../_service/projects.service';
import { Project } from '../_models/Project';
import { NgbCarousel, NgbSlide } from '@ng-bootstrap/ng-bootstrap';
import { NgFor } from '@angular/common';
import { ThemeService } from '../_service/theme.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapBriefcaseFill, bootstrapCheck2Circle, bootstrapFileEarmarkFill, bootstrapFloppy2Fill, bootstrapRocketTakeoff, bootstrapStopwatch } from '@ng-icons/bootstrap-icons';
import { Subscription } from 'rxjs';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-home',
  imports: [NgbCarousel, NgFor, NgbSlide, NgIcon, RevealDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  providers: [
    provideIcons({
      bootstrapRocketTakeoff,
      bootstrapStopwatch,
      bootstrapBriefcaseFill,
      bootstrapFileEarmarkFill,
      bootstrapFloppy2Fill,
      bootstrapCheck2Circle
    }),
  ],
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  featuredProjects = {} as Project;
  private themeSub!: Subscription;
  private particleColor = "rgba(255,255,255,0.6)";
  private animationFrameId!: number;
  skills = [
    { name: "Angular", icon: 'material-icon-theme:angular' },
    { name: "React", icon: 'material-icon-theme:react' },
    { name: "Next.js", icon: 'devicon:nextjs' },
    { name: "Node.js", icon: 'material-icon-theme:nodejs' },
    { name: 'HTML', icon: 'devicon:html5' },
    { name: "JavaScript", icon: 'material-icon-theme:javascript' },
    { name: "TypeScript", icon: 'material-icon-theme:typescript' },
    { name: 'CSS', icon: 'devicon:css' },
    { name: 'Tailwind CSS', icon: 'devicon:tailwindcss' },
    { name: 'Bootstrap', icon: 'devicon:bootstrap' },
    { name: 'Git', icon: 'material-icon-theme:git' },
    { name: 'Github', icon: 'devicon:github' },
    { name: 'Docker', icon: 'material-icon-theme:docker' },
    { name: 'Jenkins', icon: 'devicon:jenkins' },
    { name: 'C++', icon: 'devicon:cplusplus' },
    { name: 'Python', icon: 'material-icon-theme:python' },
    { name: 'Java', icon: 'devicon:java' },
    { name: 'Flutter', icon: 'devicon:flutter' },
    { name: 'MySQL', icon: 'logos:mysql' },
    { name: "PostgreSQL", icon: 'logos:postgresql' },
    { name: "Prisma", icon: 'devicon:prisma' },
    { name: "MongoDB", icon: 'devicon:mongodb' },
    { name: 'Figma', icon: 'devicon:figma' },
  ];
  //private raindrops: HTMLElement[] = [];
  //private observer!: IntersectionObserver;
  //private isVisible = true;

  constructor(
    private titleService: Title,
    private renderer: Renderer2,
    private projectsService: ProjectsService,
    public themeService: ThemeService,
    private el: ElementRef
  ) {
    this.titleService.setTitle('Accueil - Portfolio de Jester CESAR');
  }
  ngOnDestroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.themeSub) {
      this.themeSub.unsubscribe();
    }
  }

  ngAfterViewInit(): void {
    this.themeSub = this.themeService.appliedTheme$.subscribe(theme => {
      this.particleColor = theme === 'light'
        ? "rgba(14, 14, 152, 0.6)"   // 🔵 bleu en light
        : "rgba(255,255,255,0.6)";
    });
    this.startTyping();
    this.initParticles();
  }

  startTyping() {
    const words = ["interfaces élégantes", "applications web", "solutions modernes"];
    const element = document.querySelector(".typing") as HTMLElement;
    let wordIndex = 0, charIndex = 0, deleting = false;

    const type = () => {
      const current = words[wordIndex];
      element.textContent = deleting ? current.substring(0, charIndex--) : current.substring(0, charIndex++);

      if (!deleting && charIndex === current.length + 1) {
        deleting = true;
        setTimeout(type, 1200);
        return;
      }
      if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }

      setTimeout(type, deleting ? 60 : 90);
    };

    type();
  }

  initParticles() {
    const canvas = document.getElementById("heroCanvas") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; size: number }[] = [];

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: 1 + Math.random() * 2,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > width) p.x = 0;
        if (p.y > height) p.y = 0;

        ctx.fillStyle = this.particleColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      this.animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    window.onresize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
  }

  DownloadFile() {
    const link = this.renderer.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '/cv-jester-cesar.pdf');
    link.setAttribute('download', 'cv-jester-cesar.pdf');
    link.click();
    link.remove();
  }

  ngOnInit(): void {
    this.featuredProjects = this.projectsService.GetLastProject();
    
    // Arrêter l'animation quand on quitte la page
    //window.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  /*ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show-on-scroll');
          }
        });
      },
      { threshold: 0.2 }
    );

    this.el.nativeElement
      .querySelectorAll('.fade-up, .fade-up-delay, .fade-up-delay-2')
      .forEach((el: HTMLElement) => this.observer.observe(el));

    this.initRainAnimation();
  }

  ngOnDestroy(): void {
    this.stopRainAnimation();
    window.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleVisibilityChange = () => {
    this.isVisible = !document.hidden;
    if (!this.isVisible) {
      this.stopRainAnimation();
    } else {
      const heroSection = this.el.nativeElement.querySelector('.hero-section');
      if (heroSection) {
        this.initRainAnimation();
      }
    }
  };

  private stopRainAnimation(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.raindrops.forEach(drop => drop.remove());
    this.raindrops = [];
    const rain = this.el.nativeElement.querySelector('.rain-container');
    if (rain) rain.remove();
    if (this.observer) this.observer.disconnect();
  }

  private initRainAnimation(): void {
    const heroSection = this.el.nativeElement.querySelector('.hero-section');
    if (!heroSection || !this.isVisible) return;

    const rainContainer = this.renderer.createElement('div');
    this.renderer.addClass(rainContainer, 'rain-container');
    this.renderer.appendChild(heroSection, rainContainer);

    const numberOfDrops = Math.floor(window.innerWidth / 15);
    for (let i = 0; i < numberOfDrops; i++) {
      this.createRaindrop(rainContainer);
    }

    this.animateRain(rainContainer);
  }

  private createRaindrop(container: HTMLElement): void {
    const drop = this.renderer.createElement('div');
    this.renderer.addClass(drop, 'raindrop');

    const x = Math.random() * 100;
    const delay = Math.random() * 5;
    const duration = 2 + Math.random() * 2;
    const opacity = 0.3 + Math.random() * 0.4;
    const size = 1 + Math.random() * 2;

    this.renderer.setStyle(drop, 'left', `${x}%`);
    this.renderer.setStyle(drop, 'animation-delay', `${delay}s`);
    this.renderer.setStyle(drop, 'animation-duration', `${duration}s`);
    this.renderer.setStyle(drop, 'opacity', opacity);
    this.renderer.setStyle(drop, 'width', `${size}px`);

    this.renderer.appendChild(container, drop);
    this.raindrops.push(drop);
  }

  private animateRain(container: HTMLElement): void {
    if (!this.isVisible) return;

    let lastTime = Date.now();
    
    const animate = () => {
      if (!this.isVisible) return;

      const currentTime = Date.now();
      const elapsed = currentTime - lastTime;

      if (elapsed > 200) {
        this.createRaindrop(container);
        lastTime = currentTime;

        if (this.raindrops.length > 100) {
          const oldDrop = this.raindrops.shift();
          if (oldDrop && oldDrop.parentNode) {
            this.renderer.removeChild(container, oldDrop);
          }
        }
      }

      this.animationFrameId = requestAnimationFrame(animate);
    };

    animate();
  }*/
}