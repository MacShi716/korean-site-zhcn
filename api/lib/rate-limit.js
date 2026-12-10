'use strict';

/*
 * Best-effort per-IP rate limit for the serverless functions.
 * State lives in the warm function instance only, so it caps bursts from one
 * client rather than giving a global guarantee. On Vercel, x-real-ip and
 * x-forwarded-for are set by the platform from the real client address.
 * Requests without any client address (local tests, server-to-server) are not limited.
 */

const buckets = new Map();
const MAX_KEYS = 5000;

function clientIp(req) {
  const headers = (req && req.headers) || {};
  const pick = (name) => {
    const key = Object.keys(headers).find((item) => item.toLowerCase() === name);
    const value = key ? headers[key] : '';
    return typeof value === 'string' ? value : '';
  };
  const real = pick('x-real-ip').trim();
  if (real) return real;
  const forwarded = pick('x-forwarded-for').split(',')[0].trim();
  return forwarded;
}

function prune(now) {
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size > MAX_KEYS) {
    const drop = buckets.size - MAX_KEYS;
    let i = 0;
    for (const key of buckets.keys()) {
      if (i++ >= drop) break;
      buckets.delete(key);
    }
  }
}

/**
 * Returns { limited: false } or { limited: true, retryAfter } (seconds).
 * Fixed window: `limit` requests per `windowMs` per route + IP.
 */
function checkRate(req, route, limit, windowMs, now = Date.now()) {
  const ip = clientIp(req);
  if (!ip) return { limited: false };
  if (buckets.size > MAX_KEYS) prune(now);
  const key = route + '|' + ip;
  let entry = buckets.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    buckets.set(key, entry);
  }
  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);
  if (entry.count > limit) {
    return { limited: true, remaining, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { limited: false, remaining };
}

function rejectIfLimited(req, res, route, limit, windowMs) {
  const verdict = checkRate(req, route, limit, windowMs);
  if (typeof verdict.remaining === 'number') {
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', String(verdict.remaining));
  }
  if (!verdict.limited) return false;
  res.setHeader('Retry-After', String(verdict.retryAfter));
  res.status(429).json({ error: 'too many requests', code: 'rate_limited' });
  return true;
}

function resetRateLimits() {
  buckets.clear();
}

module.exports = { checkRate, clientIp, rejectIfLimited, resetRateLimits };
