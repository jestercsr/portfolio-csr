import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../_service/consent.service';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cookie-banner.component.html',
  styleUrl: './cookie-banner.component.css'
})
export class CookieBannerComponent {
  readonly consent = inject(ConsentService);

  readonly showDetails = signal(false);
  readonly analyticsChoice = signal(false);
  readonly hasChoice = computed(() => this.consent.ANALYTICS_AVAILABLE);

  toggleDetails(): void {
    this.analyticsChoice.set(this.consent.analytics());
    this.showDetails.update((v) => !v);
  }

  toggleAnalytics(): void {
    this.analyticsChoice.update((v) => !v);
  }

  saveChoice(): void {
    this.consent.save(this.analyticsChoice());
    this.showDetails.set(false);
  }
}