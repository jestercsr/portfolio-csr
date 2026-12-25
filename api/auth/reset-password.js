import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

let mongoClient = null;
let db = null;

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

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function sendConfirmation(user) {
  const host = process.env.SMTP_HOST;
  if (!host) return;
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  const when = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
  await transport.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: user.email,
    subject: 'Votre mot de passe a été modifié',
    text: [
      `Bonjour ${user.name || ''},`,
      '',
      `Le mot de passe de votre compte a été modifié le ${when}.`,
      'Toutes les sessions ouvertes ont été déconnectées.',
      '',
      "Si vous n'êtes pas à l'origine de ce changement, demandez immédiatement une nouvelle réinitialisation.",
    ].join('\n'),
  });
}

const MAX_ATTEMPTS = 5;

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

  try {
    const { token, email, password } = req.body || {};

    if (!token || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
      return res.status(400).json({ error: 'Lien invalide ou expiré' });
    }

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Veuillez confirmer votre adresse e-mail' });
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password minimum 8 caractères' });
    }

    const database = await connectToDatabase();
    const resets = database.collection('password_resets');
    const users = database.collection('users');

    const tokenHash = sha256(token);
    const reset = await resets.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: MAX_ATTEMPTS },
    });

    if (!reset) {
      return res.status(400).json({ error: 'Lien invalide ou expiré' });
    }

    const user = await users.findOne({ _id: reset.userId });
    if (!user) {
      await resets.deleteOne({ _id: reset._id });
      return res.status(400).json({ error: 'Lien invalide ou expiré' });
    }

    // Vérification d'identité : le lien (reçu par mail) + l'adresse e-mail du compte
    const provided = email.trim().toLowerCase();
    const expected = String(user.email).trim().toLowerCase();

    if (!safeEqual(provided, expected)) {
      const updated = await resets.findOneAndUpdate(
        { _id: reset._id },
        { $inc: { attempts: 1 } },
        { returnDocument: 'after' }
      );
      const attempts = (updated && (updated.value || updated).attempts) || 0;
      const remaining = Math.max(0, MAX_ATTEMPTS - attempts);

      if (remaining === 0) {
        await resets.deleteOne({ _id: reset._id });
        return res.status(400).json({ error: 'Trop de tentatives. Demandez un nouveau lien.' });
      }

      return res.status(400).json({
        error: `Adresse e-mail incorrecte. ${remaining} tentative${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}.`,
      });
    }

    // Utilisation unique : on « consomme » le jeton de façon atomique
    const claim = await resets.updateOne(
      { _id: reset._id, usedAt: null },
      { $set: { usedAt: new Date() } }
    );
    if (claim.modifiedCount !== 1) {
      return res.status(400).json({ error: 'Lien invalide ou expiré' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const now = new Date();

    await users.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword, passwordChangedAt: now, updatedAt: now } }
    );

    // Plus aucun jeton actif pour ce compte
    await resets.deleteMany({ userId: user._id });

    try {
      await sendConfirmation(user);
    } catch (mailError) {
      console.error('Confirmation mail failed:', mailError);
    }

    return res.status(200).json({
      success: true,
      message: 'Mot de passe modifié. Vous pouvez vous connecter.',
    });
  } catch (error) {
    console.error('Error resetting password:', error);
    return res.status(500).json({ error: 'Erreur lors de la réinitialisation' });
  }
};