import {
  buildCookieHeader,
  getAuthConfig,
  getAuthenticatedSession,
  readJsonBody,
  safeEqual,
  sendJson,
  signSessionToken,
} from './_lib/auth.js';

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  // Check current session
  if (method === 'GET') {
    const { configured, session } = getAuthenticatedSession(req);
    return sendJson(res, 200, {
      configured,
      authenticated: Boolean(session),
      username: session?.u || null,
      publishConfigured: Boolean(process.env.GITHUB_TOKEN && (process.env.GITHUB_REPO || 'nitintamilvendan04/cake-avenue-karuna-sweets')),
    });
  }

  // Login
  if (method === 'POST') {
    const cfg = getAuthConfig();
    if (!cfg.configured) {
      return sendJson(res, 503, {
        error:
          'Admin authentication is not configured yet. Set ADMIN_PASSWORD (min 6 chars) and ADMIN_SESSION_SECRET (min 16 chars) in Vercel Environment Variables, then redeploy.',
      });
    }

    let body = {};
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid request body.' });
    }

    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    const userOk = safeEqual(username.toLowerCase(), cfg.username.toLowerCase());
    const passOk = safeEqual(password, cfg.password);

    if (!userOk || !passOk) {
      return sendJson(res, 401, { error: 'Invalid username or password.' });
    }

    const token = signSessionToken(cfg.username, cfg.secret);
    return sendJson(
      res,
      200,
      { authenticated: true, username: cfg.username },
      { 'Set-Cookie': buildCookieHeader(token) }
    );
  }

  // Logout
  if (method === 'DELETE') {
    return sendJson(
      res,
      200,
      { authenticated: false },
      { 'Set-Cookie': buildCookieHeader('', 0) }
    );
  }

  return sendJson(res, 405, { error: 'Method not allowed.' });
}
