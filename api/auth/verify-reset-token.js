import { MongoClient, ObjectId } from 'mongodb';
import crypto from 'crypto';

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
    const token = req.body && req.body.token;

    if (!token || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
      return res.status(400).json({ valid: false, error: 'Lien invalide ou expiré' });
    }

    const database = await connectToDatabase();
    const reset = await database.collection('password_resets').findOne({
      tokenHash: sha256(token),
      usedAt: null,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: MAX_ATTEMPTS },
    });

    if (!reset) {
      return res.status(400).json({ valid: false, error: 'Lien invalide ou expiré' });
    }

    return res.status(200).json({
      valid: true,
      expiresAt: reset.expiresAt.toISOString(),
    });
  } catch (error) {
    console.error('Error verifying reset token:', error);
    return res.status(500).json({ valid: false, error: 'Erreur lors de la vérification du lien' });
  }
};