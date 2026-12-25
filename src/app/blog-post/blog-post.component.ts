import { DatePipe, NgFor, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { BlogPost } from '../_models/BlogPost';
import { ActivatedRoute, Router } from '@angular/router';
import { BlogService } from '../_service/blog.service';
import { SeoService } from '../_service/seo.service';
import { highlight, languageLabel, Token } from '../_models/CodeHighlight';

@Component({
  selector: 'app-blog-post',
  imports: [NgFor, DatePipe, NgIf, NgSwitch, NgSwitchCase],
  standalone: true,
  templateUrl: './blog-post.component.html',
  styleUrls: ['./blog-post.component.css', '../styles/vscode-theme.css']
})
export class BlogPostComponent implements OnInit {
  post!: BlogPost;
  minutes = 1;
  copied: number | null = null;

  codeLines: Record<number, Token[][]> = {};
  languageNames: Record<number, string> = {};

  constructor(private route: ActivatedRoute, private router: Router, private blog: BlogService, private seo: SeoService) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.load(params.get('slug')));
  }

  private load(slug: string | null): void {
    const post = slug ? this.blog.getBySlug(slug) : undefined;
    if (!post) {
      this.router.navigate(['/404'], { skipLocationChange: true });
      return;
    }
    this.post = post;
    this.minutes = this.blog.readingTime(post);

    this.codeLines = {};
    this.languageNames = {};
    post.blocs.forEach((b, i) => {
      if (b.type === 'code') {
        this.codeLines[i] = highlight(b.code, b.lang);
        this.languageNames[i] = languageLabel(b.lang);
      }
    });

    this.seo.update({
      title: post.titre,
      description: post.resume,
      path: `/blog/${post.slug}`,
      type: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.titre,
        description: post.resume,
        datePublished: post.date,
        dateModified: post.date,
        inLanguage: 'fr',
        keywords: post.tags.join(', '),
        author: { '@type': 'Person', name: 'Jester CESAR' },
        mainEntityOfPage: `https://portfolio-jester-cesar.vercel.app/blog/${post.slug}`
      }
    });
    window.scrollTo({ top: 0 });
  }

  async copy(code: string, index: number): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      this.copied = index;
      setTimeout(() => (this.copied = null), 1600);
    } catch {}
  }
}
