const OWNER = process.env.GITHUB_OWNER || 'jestercsr';
const NAME_RE = /^[A-Za-z0-9._-]+$/;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { owner, repo, path } = req.query;

  if (!owner || !repo) {
    return res.status(400).json({ error: 'owner and repo are required' });
  }

  if (owner !== OWNER || !NAME_RE.test(repo)) {
    return res.status(403).json({ error: 'Dépôt non autorisé' });
  }

  if (path && (path.includes('..') || path.startsWith('/'))) {
    return res.status(400).json({ error: 'Chemin invalide' });
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-jester-cesar',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
  };

  try {
    // HEAD = branche par défaut (main ou master)
    const url = path
      ? `https://api.github.com/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`
      : `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;

    const response = await fetch(url, { headers });
    const data = await response.json();

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(response.status).json(data);
  } catch (err) {
    console.error('GitHub proxy failed:', err);
    return res.status(500).json({ error: 'GitHub proxy failed' });
  }
}