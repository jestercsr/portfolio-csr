import { DatePipe, NgFor } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { BlogPost } from '../_models/BlogPost';
import { BlogService } from '../_service/blog.service';
import { SeoService } from '../_service/seo.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-blog',
  imports: [NgFor, DatePipe, RouterLink],
  standalone: true,
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.css'
})
export class BlogComponent implements OnInit {
  posts: BlogPost[] = [];
  
  constructor(public blog: BlogService, private seo: SeoService) {}

  ngOnInit(): void {
    this.posts = this.blog.getAll();
    this.seo.update({
      title: 'Blog technique - Portfolio de Jester CESAR',
      description: "Articles techniques sur Angular, Node.js, la sécurité des API et le développement web freelance."
    });
  }

}
