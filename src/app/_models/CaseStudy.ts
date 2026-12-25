export interface CaseStudy {
  slug: string;
  projectId: number;
  titre: string;
  accroche: string;
  role: string;
  periode: string;
  contexte: string;
  objectifs: string[];
  solution: string;
  fonctionnalites: string[];
  stack: { categorie: string; items: string[] }[];
  defis?: { titre: string; texte: string }[];
  resultats?: string[];
  liens: { label: string; url: string }[];
}