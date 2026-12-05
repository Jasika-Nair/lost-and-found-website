const { HttpError } = require('../utils/http');

function headers(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
}

// CSRF protection: another website cannot add a custom header without passing CORS.
function csrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  return req.headers['x-requested-with'] === 'lostfound' ? next() : next(new HttpError(403, 'Request blocked'));
}

// Small in-memory limiter for login/register (use a shared store if you run several servers).
function rateLimit({ max = 20, windowMs = 15 * 60 * 1000 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);
    if (!entry || now > entry.reset) {
      hits.set(req.ip, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count += 1;
    return entry.count > max ? next(new HttpError(429, 'Too many attempts. Please wait a few minutes.')) : next();
  };
}

module.exports = { headers, csrf, rateLimit };
