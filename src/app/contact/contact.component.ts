import { Component, OnInit } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { bootstrapLinkedin, bootstrapGithub } from '@ng-icons/bootstrap-icons';
import { VirtualCardComponent } from "../virtual-card/virtual-card.component";
import { FeedbackComponent } from "../feedback/feedback.component";
import { SeoService } from '../_service/seo.service';

@Component({
  selector: 'app-contact',
  imports: [VirtualCardComponent, FeedbackComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  providers: [provideIcons({ bootstrapLinkedin, bootstrapGithub })]
})
export class ContactComponent implements OnInit {
  constructor(private seo: SeoService) {}

  ngOnInit(): void {
    this.seo.update({
      title: 'Contact - Portfolio de Jester CESAR',
      description: 'Contactez Jester CESAR, développeur web et mobile.',
      noindex: false
    });
  }
}
