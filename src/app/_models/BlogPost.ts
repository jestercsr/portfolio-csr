export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'code'; lang: string; code: string };

export interface BlogPost {
  slug: string;
  titre: string;
  resume: string;
  date: string;
  tags: string[];
  blocs: BlogBlock[];
}