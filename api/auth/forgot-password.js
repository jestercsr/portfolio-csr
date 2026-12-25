import { MongoClient } from 'mongodb';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

let mongoClient = null;
let db = null;
let indexesReady = false;

async function connectToDatabase() {
  if (db) return db;

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error('MONGODB_URI not set');

  if (!mongoClient) {
    mongoClient = new MongoClient(mongoUri);
    await mongoClient.connect();
  }

  db = mongoClient.db(process.env.MONGODB_DB_NAME || 'portfolio');
  return db;
}

async function ensureIndexes(database) {
  if (indexesReady) return;
  const resets = database.collection('password_resets');
  await resets.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await resets.createIndex({ tokenHash: 1 }, { unique: true });
  await resets.createIndex({ userId: 1 });
  indexesReady = true;
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function createTransport() {
  const host = process.env.SMTP_HOST;
  if (!host) throw new Error('SMTP_HOST not set');
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function buildMail(name, link) {
  const safeName = escapeHtml(name || '');
  const text = [
    `Bonjour ${name || ''},`,
    '',
    'Une réinitialisation de mot de passe a été demandée pour votre compte.',
    'Ouvrez ce lien dans les 30 minutes, puis confirmez votre adresse e-mail :',
    link,
    '',
    "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe reste inchangé.",
  ].join('\n');

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#121114;font-family:Arial,Helvetica,sans-serif;color:#edebe6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#121114;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;background:#1a1920;border:1px solid #2c2a33;border-radius:2px;">
        <tr><td style="padding:32px;">
          <p style="margin:0 0 20px;font-size:13px;color:#93909b;font-family:'Courier New',monospace;">Réinitialisation du mot de passe</p>
          <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;font-weight:600;color:#edebe6;">Bonjour ${safeName},</h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#c9c6cf;">
            Une réinitialisation de mot de passe a été demandée pour votre compte.
            Le lien ci-dessous est valable <strong>30 minutes</strong> et ne peut servir qu'une seule fois.
            Vous devrez confirmer l'adresse e-mail du compte pour finaliser le changement.
          </p>
          <p style="margin:0 0 28px;">
            <a href="${link}" style="display:inline-block;background:#4f5dff;color:#ffffff;text-decoration:none;padding:13px 22px;border-radius:2px;font-size:15px;font-weight:600;">Choisir un nouveau mot de passe</a>
          </p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#93909b;">Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :</p>
          <p style="margin:0 0 24px;font-size:12px;line-height:1.5;color:#93909b;word-break:break-all;">${link}</p>
          <p style="margin:0;font-size:13px;line-height:1.5;color:#93909b;">Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe reste inchangé.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { text, html };
}

const COOLDOWN_MS = 60 * 1000;
const TTL_MS = 30 * 60 * 1000;

export default async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Réponse volontairement identique que le compte existe ou non (pas d'énumération d'utilisateurs)
  const genericResponse = {
    success: true,
    message: 'Si un compte correspond à cette adresse, un e-mail de réinitialisation vient d\'être envoyé.',
  };

  try {
    const rawEmail = req.body && req.body.email;

    if (!rawEmail || typeof rawEmail !== 'string' || !rawEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return res.status(400).json({ error: 'Email invalide' });
    }

    const email = rawEmail.trim();

    const database = await connectToDatabase();
    await ensureIndexes(database);

    const users = database.collection('users');
    const resets = database.collection('password_resets');

    // Recherche insensible à la casse
    const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const user = await users.findOne({ email: { $regex: `^${escaped}$`, $options: 'i' } });

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Délai minimal entre deux demandes
    const recent = await resets.findOne({
      userId: user._id,
      createdAt: { $gt: new Date(Date.now() - COOLDOWN_MS) },
    });
    if (recent) {
      return res.status(200).json(genericResponse);
    }

    // Un seul jeton actif par compte
    await resets.deleteMany({ userId: user._id });

    const token = crypto.randomBytes(32).toString('hex');
    const now = new Date();

    await resets.insertOne({
      userId: user._id,
      tokenHash: sha256(token),
      attempts: 0,
      usedAt: null,
      createdAt: now,
      expiresAt: new Date(now.getTime() + TTL_MS),
    });

    const appUrl = (process.env.APP_URL || 'https://portfolio-jester-cesar.vercel.app').replace(/\/+$/, '');
    const link = `${appUrl}/auth/reset-password?token=${token}`;
    const { text, html } = buildMail(user.name, link);

    const transport = createTransport();
    await transport.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: user.email,
      subject: 'Réinitialisation de votre mot de passe',
      text,
      html,
    });

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error('Error in forgot-password:', error);
    // Même réponse pour ne pas révéler l'état interne
    return res.status(200).json(genericResponse);
  }
};