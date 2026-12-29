'use strict';

/*
 * Best-effort per-IP, per-user, and daily global caps for serverless functions.
 * State lives in the warm function instance, capping bursts and runaway spend.
 * On Vercel, x-real-ip and x-forwarded-for are set by the platform.
 * Requests without any client address (local tests, server-to-server) are not IP-limited.
 */

const buckets = new Map();
const dailyBuckets = new Map();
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

function checkKeyRate(key, limit, windowMs, now = Date.now()) {
  if (!key) return { limited: false };
  if (buckets.size > MAX_KEYS) prune(now);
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

/**
 * Returns { limited: false } or { limited: true, retryAfter } (seconds).
 * Fixed window: `limit` requests per `windowMs` per route + IP.
 */
function checkRate(req, route, limit, windowMs, now = Date.now()) {
  const ip = clientIp(req);
  if (!ip) return { limited: false };
  return checkKeyRate(route + '|ip|' + ip, limit, windowMs, now);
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

function rejectIfUserLimited(userId, res, route, limit, windowMs) {
  const id = String(userId || '').trim();
  if (!id) return false;
  const verdict = checkKeyRate(route + '|user|' + id, limit, windowMs);
  if (!verdict.limited) return false;
  res.setHeader('Retry-After', String(verdict.retryAfter));
  res.status(429).json({ error: 'too many requests', code: 'rate_limited' });
  return true;
}

function utcDayKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

function parseDailyCap(envValue, fallback = 500) {
  const parsed = Math.floor(Number(envValue));
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
}

function checkDailyGlobalCap(route, limit, now = Date.now()) {
  const cap = parseDailyCap(limit, 500);
  const day = utcDayKey(now);
  const key = route + '|day|' + day;
  for (const existingKey of dailyBuckets.keys()) {
    if (!existingKey.endsWith('|day|' + day)) dailyBuckets.delete(existingKey);
  }
  const count = (dailyBuckets.get(key) || 0) + 1;
  dailyBuckets.set(key, count);
  if (count > cap) {
    return { limited: true, count, cap };
  }
  return { limited: false, count, cap };
}

function resetRateLimits() {
  buckets.clear();
  dailyBuckets.clear();
}

module.exports = {
  checkKeyRate,
  checkRate,
  checkDailyGlobalCap,
  clientIp,
  parseDailyCap,
  rejectIfLimited,
  rejectIfUserLimited,
  resetRateLimits,
};
