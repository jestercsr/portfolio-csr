import { Injectable } from '@angular/core';
import { BlogBlock, BlogPost } from '../_models/BlogPost';

@Injectable({ providedIn: 'root' })
export class BlogService {
  readonly posts: BlogPost[] = [
    {
      slug: 'reinitialisation-mot-de-passe-securisee',
      titre: 'Réinitialiser un mot de passe de façon sûre (Angular, Vercel, MongoDB)',
      resume: "Jeton à usage unique, durée de vie courte, vérification d'identité et invalidation des anciennes sessions : les cinq règles d'un « mot de passe oublié » qui tient la route.",
      date: '2026-12-01',
      tags: ['Sécurité', 'Node.js', 'MongoDB'],
      blocs: [
        { type: 'p', text: "Un « mot de passe oublié » est souvent la porte la plus faible d'une application : si elle est mal conçue, elle permet de prendre le contrôle d'un compte sans connaître son mot de passe. Voici les règles que j'applique, avec des fonctions serverless Vercel et MongoDB." },
        { type: 'h2', text: '1. Un jeton aléatoire, stocké uniquement sous forme de hash' },
        { type: 'p', text: "Le lien envoyé par e-mail contient un jeton imprévisible. En base, on ne conserve que son empreinte : si la base fuite, les liens restent inutilisables." },
        { type: 'code', lang: 'js', code: "import crypto from 'crypto';\n\nconst token = crypto.randomBytes(32).toString('hex');      // envoyé par e-mail\nconst tokenHash = crypto.createHash('sha256').update(token).digest('hex'); // stocké\n\nawait resets.insertOne({\n  userId: user._id,\n  tokenHash,\n  attempts: 0,\n  usedAt: null,\n  expiresAt: new Date(Date.now() + 30 * 60 * 1000)\n});" },
        { type: 'h2', text: '2. Une durée de vie courte, nettoyée automatiquement' },
        { type: 'p', text: "Trente minutes suffisent. Un index TTL laisse MongoDB supprimer les documents expirés tout seul." },
        { type: 'code', lang: 'js', code: "await resets.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });\nawait resets.createIndex({ tokenHash: 1 }, { unique: true });" },
        { type: 'h2', text: '3. Ne jamais révéler si un compte existe' },
        { type: 'p', text: "Que l'adresse soit connue ou non, la réponse est identique. Sinon, le formulaire devient un outil pour deviner qui a un compte. J'ajoute un délai minimal entre deux demandes pour limiter les abus." },
        { type: 'code', lang: 'js', code: "const generic = { success: true, message: \"Si un compte correspond, un e-mail vient d'être envoyé.\" };\n\nconst user = await users.findOne({ email });\nif (!user) return res.status(200).json(generic);" },
        { type: 'h2', text: '4. Vérifier l\'identité, puis consommer le jeton une seule fois' },
        { type: 'p', text: "Le lien seul prouve qu'on a accès à la boîte mail. Pour aller plus loin, la page demande aussi l'adresse du compte, avec un nombre de tentatives limité. Quand tout est bon, le jeton est « consommé » de façon atomique : deux requêtes simultanées ne peuvent pas l'utiliser toutes les deux." },
        { type: 'code', lang: 'js', code: "const claim = await resets.updateOne(\n  { _id: reset._id, usedAt: null },\n  { $set: { usedAt: new Date() } }\n);\nif (claim.modifiedCount !== 1) {\n  return res.status(400).json({ error: 'Lien invalide ou expiré' });\n}" },
        { type: 'h2', text: '5. Invalider les anciennes sessions' },
        { type: 'p', text: "Changer le mot de passe doit déconnecter les sessions ouvertes, sinon un attaquant déjà connecté reste connecté. Avec des JWT, on enregistre la date du changement et on refuse tout jeton émis avant." },
        { type: 'code', lang: 'js', code: "await users.updateOne({ _id: user._id }, { $set: { password: hash, passwordChangedAt: new Date() } });\n\n// à chaque requête authentifiée\nif (user.passwordChangedAt &&\n    decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {\n  return res.status(401).json({ error: 'Session expirée' });\n}" },
        { type: 'p', text: "Avec ces cinq règles, un lien volé après usage ne sert à rien, un lien ancien non plus, et une fuite de base de données ne livre aucun accès. Il reste à envoyer un e-mail de confirmation à chaque changement, pour alerter le propriétaire du compte." }
      ]
    },
    {
      slug: 'verifier-un-jwt-cote-api',
      titre: 'Vérifier un JWT côté API : lire l\'en-tête ne suffit pas',
      resume: "Une erreur fréquente : une fonction « verifyAuth » qui vérifie la présence du jeton, pas sa validité. Comment la repérer et la corriger.",
      date: '2026-12-01',
      tags: ['Sécurité', 'JWT', 'API'],
      blocs: [
        { type: 'p', text: "Dans beaucoup de petits projets, une route protégée commence par une fonction qui « contrôle l'authentification ». Il arrive qu'elle ne contrôle en réalité presque rien." },
        { type: 'h2', text: 'Le piège' },
        { type: 'code', lang: 'js', code: "function verifyAuth(req) {\n  const authHeader = req.headers.authorization;\n  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;\n  return !!authHeader; // vrai pour « Bearer n'importe-quoi »\n}" },
        { type: 'p', text: "Cette fonction accepte n'importe quel texte après « Bearer ». Un simple appel avec un faux jeton donne accès aux données. Le test passe en développement parce que le vrai jeton fonctionne aussi : rien ne signale l'erreur." },
        { type: 'h2', text: 'La version correcte, en trois contrôles' },
        { type: 'ul', items: [
          'La signature et l\'expiration du jeton (jwt.verify).',
          'L\'existence du compte en base : un compte supprimé ne doit plus passer.',
          'Le rôle : toutes les personnes inscrites ne doivent pas forcément voir les données d\'administration.'
        ] },
        { type: 'code', lang: 'js', code: "import jwt from 'jsonwebtoken';\n\nasync function verifyAuth(req) {\n  const header = req.headers.authorization;\n  if (!header?.startsWith('Bearer ')) return false;\n\n  let decoded;\n  try {\n    decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);\n  } catch {\n    return false;\n  }\n\n  const user = await users.findOne({ _id: new ObjectId(decoded.userId) });\n  if (!user) return false;\n\n  const admin = process.env.ADMIN_EMAIL;\n  return !admin || user.email.toLowerCase() === admin.toLowerCase();\n}" },
        { type: 'h2', text: 'Deux détails qui comptent' },
        { type: 'ul', items: [
          'Pas de secret par défaut : si JWT_SECRET est absent, mieux vaut que l\'API refuse de démarrer plutôt que de signer avec une valeur connue de tous.',
          'Un appel `await` est nécessaire : sans lui, la fonction renvoie une promesse, toujours « vraie », et la protection disparaît sans erreur.'
        ] },
        { type: 'p', text: "Pour vérifier votre propre API, essayez une requête avec un jeton inventé : si elle répond 200, la route est ouverte." }
      ]
    },
    {
      slug: 'generateur-de-devis-modulable-angular',
      titre: 'Construire un générateur de devis modulable en Angular',
      resume: "Options avec bornes, délais, promotions : comment structurer les données et le calcul pour que le prix reste lisible et testable.",
      date: '2026-12-01',
      tags: ['Angular', 'TypeScript', 'Architecture'],
      blocs: [
        { type: 'p', text: "Un simulateur de devis a l'air simple jusqu'à ce que les options s'accumulent : nombre de pages plafonné, tickets de maintenance, délais plus ou moins serrés, remises selon le profil du client. Tout se joue dans la façon de modéliser les données." },
        { type: 'h2', text: 'Des options décrites par des données, pas par du code' },
        { type: 'p', text: "Plutôt qu'un gros `if` par option, chaque option est un objet : ses bornes, son prix unitaire, sa valeur par défaut. Le formulaire et le calcul lisent la même description." },
        { type: 'code', lang: 'ts', code: "interface QuoteOption {\n  id: string;\n  label: string;\n  unitPrice: number;\n  min: number;\n  max: number;\n  value: number; // sélection de l'utilisateur\n}\n\nconst pages: QuoteOption = {\n  id: 'pages', label: 'Pages supplémentaires',\n  unitPrice: 80, min: 0, max: 10, value: 0\n};" },
        { type: 'h2', text: 'Un calcul pur et ordonné' },
        { type: 'p', text: "L'ordre des opérations change le résultat. Je fixe une règle : on additionne le prix de base et les options, on applique le coefficient de délai, puis la promotion en dernier. Dans une fonction pure, cette règle devient testable sans interface." },
        { type: 'code', lang: 'ts', code: "function computeTotal(base: number, options: QuoteOption[], delayFactor: number, promoRate: number) {\n  const extras = options.reduce((sum, o) => sum + o.unitPrice * o.value, 0);\n  const subtotal = (base + extras) * delayFactor;\n  const discount = subtotal * promoRate;\n  return { subtotal, discount, total: subtotal - discount };\n}\n\ncomputeTotal(900, [{ ...pages, value: 3 }], 1.2, 0.1);\n// => { subtotal: 1368, discount: 136.8, total: 1231.2 }" },
        { type: 'h2', text: 'Les bornes se règlent à un seul endroit' },
        { type: 'p', text: "Les boutons « plus » et « moins » du formulaire s'appuient sur `min` et `max`. Ajouter une option ou changer un plafond ne demande donc aucune modification du template." },
        { type: 'h2', text: 'Afficher le détail ligne par ligne' },
        { type: 'p', text: "Le même objet alimente l'aperçu du devis : une ligne par option, la remise visible, le total en bas. Le client comprend d'où vient chaque euro, et c'est ce qui réduit les échanges avant signature." },
        { type: 'p', text: "En séparant description, calcul et affichage, on peut ajouter une prestation en quelques lignes de données, et tester les règles de prix sans lancer l'application." }
      ]
    }
  ];

  getAll(): BlogPost[] {
    return [...this.posts].sort((a, b) => b.date.localeCompare(a.date));
  }

  getBySlug(slug: string): BlogPost | undefined {
    return this.posts.find((p) => p.slug === slug);
  }

  /** Temps de lecture estimé (200 mots par minute) */
  readingTime(post: BlogPost): number {
    const words = post.blocs.map((b) => this.blockText(b)).join(' ').split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  }

  private blockText(b: BlogBlock): string {
    if (b.type === 'ul') return b.items.join(' ');
    if (b.type === 'code') return '';
    return b.text;
  }
}