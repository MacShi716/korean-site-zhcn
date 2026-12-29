'use strict';

const { setCors, jsonError, readBody, headerValue } = require('./lib/http');
const { rejectIfLimited, rejectIfUserLimited } = require('./lib/rate-limit');
const {
  bearer,
  hasMembershipStore,
  hashCode,
  isValidCodeFormat,
  normalizeCode,
  redeemCode,
  verifyAccessToken,
} = require('./lib/membership');

const IP_RATE_LIMIT = 10; // attempts per 10 minutes per IP
const USER_RATE_LIMIT = 6; // attempts per 10 minutes per user
const RATE_WINDOW_MS = 10 * 60 * 1000;

module.exports = async function handler(req, res) {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return jsonError(res, 405, 'method not allowed', 'method_not_allowed');
  }
  if (rejectIfLimited(req, res, 'redeem', IP_RATE_LIMIT, RATE_WINDOW_MS)) {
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

  if (rejectIfUserLimited(user.id, res, 'redeem', USER_RATE_LIMIT, RATE_WINDOW_MS)) {
    return undefined;
  }

  const body = readBody(req);
  const code = normalizeCode(body && body.code);
  if (!isValidCodeFormat(code)) {
    return jsonError(res, 400, 'invalid activation code format', 'invalid_code');
  }

  if (!hasMembershipStore()) {
    return jsonError(res, 503, 'membership not configured', 'membership_unconfigured');
  }

  let result = null;
  try {
    result = await redeemCode(user.id, hashCode(code));
  } catch (error) {
    return jsonError(res, 503, 'membership not configured', 'membership_unconfigured');
  }

  if (result.status === 'ok') {
    return res.status(200).json({
      ok: true,
      planId: result.planId,
      quotaAdded: result.quotaAdded,
      quotaRemaining: result.quotaRemaining,
    });
  }
  if (result.status === 'not_found') {
    return jsonError(res, 404, 'activation code not found', 'code_not_found');
  }
  if (result.status === 'already_used') {
    return jsonError(res, 409, 'activation code already used', 'code_already_used');
  }
  if (result.status === 'expired') {
    return jsonError(res, 410, 'activation code expired', 'code_expired');
  }
  return jsonError(res, 400, 'invalid activation code', 'invalid_code');
};

module.exports.IP_RATE_LIMIT = IP_RATE_LIMIT;
module.exports.USER_RATE_LIMIT = USER_RATE_LIMIT;
