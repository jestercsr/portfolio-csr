import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'cookie_consent';
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 395; // ~13 mois, durée maximale recommandée par la CNIL

interface StoredConsent {
  analytics: boolean;
  date: string;
  version: number;
}

/**
 * Gestion du consentement.
 *
 * Aujourd'hui le site n'utilise que du stockage strictement nécessaire (thème, session) :
 * la bannière est donc purement informative. Le jour où vous ajoutez un outil de mesure
 * d'audience, passez ANALYTICS_AVAILABLE à true : la bannière propose alors « Accepter / Refuser /
 * Personnaliser », et vous ne devez charger l'outil que si `analytics()` vaut true.
 */
@Injectable({ providedIn: 'root' })
export class ConsentService {
  readonly ANALYTICS_AVAILABLE = false;
  // Incrémentez pour redemander l'avis de tout le monde (ex. ajout d'un nouvel outil)
  private readonly VERSION = 1;

  readonly visible = signal(false);
  readonly analytics = signal(false);

  constructor() {
    const stored = this.read();
    if (stored) {
      this.analytics.set(this.ANALYTICS_AVAILABLE && stored.analytics);
    } else {
      this.visible.set(true);
    }
  }

  /** « Compris » (information seule) ou « Tout accepter » */
  acceptAll(): void {
    this.save(this.ANALYTICS_AVAILABLE);
  }

  /** « Tout refuser » : seul le stockage nécessaire reste actif */
  refuseAll(): void {
    this.save(false);
  }

  save(analytics: boolean): void {
    const value = this.ANALYTICS_AVAILABLE && analytics;
    this.analytics.set(value);
    this.write({ analytics: value, date: new Date().toISOString(), version: this.VERSION });
    this.visible.set(false);
  }

  /** À brancher sur un lien « Gérer mes cookies » dans le footer */
  reopen(): void {
    this.visible.set(true);
  }

  private read(): StoredConsent | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as StoredConsent;
      const expired = Date.now() - new Date(data.date).getTime() > MAX_AGE_MS;
      if (expired || data.version !== this.VERSION) return null;
      return data;
    } catch {
      return null;
    }
  }

  private write(data: StoredConsent): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Stockage indisponible (navigation privée…) : la bannière réapparaîtra à la prochaine visite
    }
  }
}