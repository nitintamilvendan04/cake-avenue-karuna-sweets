import { getAuthenticatedSession, readJsonBody, sendJson } from './_lib/auth.js';

const DEFAULT_REPO = 'nitintamilvendan04/cake-avenue-karuna-sweets';
const DATA_PATH = 'public/data/site-data.json';

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  if (method !== 'PUT' && method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  // Strict server-side session verification
  const { configured, session } = getAuthenticatedSession(req);
  if (!configured) {
    return sendJson(res, 503, { error: 'Admin authentication is not configured in Vercel environment variables.' });
  }
  if (!session) {
    return sendJson(res, 401, { error: 'Unauthorized. Please log in first.' });
  }

  const token = process.env.GITHUB_TOKEN || '';
  const repo = process.env.GITHUB_REPO || DEFAULT_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';

  if (!token) {
    return sendJson(res, 501, {
      error:
        'Direct live publishing is not configured yet. Add GITHUB_TOKEN (with contents:write permission on your repo) in Vercel Environment Variables, or download site-data.json and upload it to public/data/site-data.json.',
    });
  }

  let payload;
  try {
    payload = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON payload.' });
  }

  if (!payload || typeof payload !== 'object' || !payload.brand || !Array.isArray(payload.products)) {
    return sendJson(res, 400, { error: 'Site data is missing required brand or products fields.' });
  }

  const apiUrl = `https://api.github.com/repos/${repo}/contents/${DATA_PATH}`;
  const ghHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'cake-avenue-admin',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  try {
    // Get existing file SHA if present
    let sha;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers: ghHeaders });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
    }

    const contentBase64 = Buffer.from(JSON.stringify(payload, null, 2), 'utf8').toString('base64');
    const commitRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Update site-data.json via Admin Dashboard (${session.u})`,
        content: contentBase64,
        branch,
        ...(sha ? { sha } : {}),
      }),
    });

    if (!commitRes.ok) {
      const errBody = await commitRes.json().catch(() => ({}));
      return sendJson(res, commitRes.status, {
        error: errBody.message || 'GitHub API rejected the update.',
      });
    }

    const result = await commitRes.json();
    return sendJson(res, 200, {
      published: true,
      commitSha: result.commit?.sha || null,
      message: 'Published to GitHub! Vercel will automatically redeploy the live site shortly.',
    });
  } catch (err) {
    return sendJson(res, 502, { error: err?.message || 'Failed to publish to GitHub.' });
  }
}
