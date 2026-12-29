'use strict';

const { setCors, jsonError, headerValue } = require('./lib/http');
const { rejectIfLimited } = require('./lib/rate-limit');
const {
  bearer,
  hasMembershipStore,
  loadMembership,
  verifyAccessToken,
} = require('./lib/membership');

const RATE_LIMIT = 30; // requests per minute per IP
const RATE_WINDOW_MS = 60 * 1000;

module.exports = async function handler(req, res) {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') {
    return jsonError(res, 405, 'method not allowed', 'method_not_allowed');
  }
  if (rejectIfLimited(req, res, 'membership', RATE_LIMIT, RATE_WINDOW_MS)) {
    return undefined;
  }

  const token = bearer(headerValue(req && req.headers, 'authorization'));
  if (!token) {
    return jsonError(res, 401, 'login required', 'login_required');
  }

  let user = null;
  try {
    user = await verifyAccessToken(token);
  } catch (error) {
    return jsonError(res, 401, 'login required', 'login_required');
  }

  if (!hasMembershipStore()) {
    return jsonError(res, 503, 'membership not configured', 'membership_unconfigured');
  }

  try {
    const status = await loadMembership(user.id);
    return res.status(200).json({
      isMember: status.isMember === true,
      quotaRemaining: status.quotaRemaining || 0,
    });
  } catch (error) {
    return jsonError(res, 503, 'membership not configured', 'membership_unconfigured');
  }
};
