#!/usr/bin/env node
/**
 * Local activation code generator for korean-site-zhcn membership.
 *
 * Generates high-entropy codes (DH-XXXX-XXXX-XXXX) using crypto.randomBytes,
 * prints plaintext codes for manual distribution, and outputs idempotent SQL
 * containing ONLY SHA-256 hashes for public.membership_codes.
 *
 * Usage:
 *   node scripts/generate-codes.mjs --plan starter --quota 50 --count 10 --note "第一批内测"
 *   node scripts/generate-codes.mjs --plan monthly --quota 200 --count 5 --expires 2027-06-30T23:59:59Z
 */

import { createHash, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Unambiguous 32-char alphabet (omits 0, O, 1, I)
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE_REGEX = /^DH-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

export function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase().replace(/s+/g, '');
}

export function hashCode(code) {
  const normalized = normalizeCode(code);
  return createHash('sha256').update(normalized).digest('hex');
}

export function generateCode() {
  const bytes = randomBytes(12);
  let chars = '';
  for (let i = 0; i < 12; i += 1) {
    chars += CODE_ALPHABET[bytes[i] & 31];
  }
  return 'DH-' + chars.slice(0, 4) + '-' + chars.slice(4, 8) + '-' + chars.slice(8, 12);
}

function sqlString(value) {
  if (value == null || value === '') return 'null';
  return "'" + String(value).replace(/'/g, "''") + "'";
}

export function generateBatch({ plan = 'starter', quota = 50, count = 10, note = '', expires = null } = {}) {
  const planId = String(plan || 'starter').trim();
  const quotaNum = Math.floor(Number(quota));
  const countNum = Math.floor(Number(count));
  if (!planId) throw new Error('plan must be non-empty');
  if (!Number.isFinite(quotaNum) || quotaNum <= 0) throw new Error('quota must be a positive integer');
  if (!Number.isFinite(countNum) || countNum <= 0 || countNum > 500) {
    throw new Error('count must be between 1 and 500');
  }
  let expiresIso = null;
  if (expires) {
    const parsed = new Date(expires);
    if (Number.isNaN(parsed.getTime())) throw new Error('invalid --expires timestamp');
    expiresIso = parsed.toISOString();
  }

  const seen = new Set();
  const items = [];
  while (items.length < countNum) {
    const code = generateCode();
    if (seen.has(code)) continue;
    seen.add(code);
    items.push({
      code,
      codeHash: hashCode(code),
      planId,
      quotaAmount: quotaNum,
      note: String(note || ''),
      expiresAt: expiresIso,
    });
  }
  return items;
}

export function buildInsertSql(items) {
  if (!Array.isArray(items) || !items.length) return '';
  const values = items.map((item) => {
    const exp = item.expiresAt ? sqlString(item.expiresAt) + '::timestamptz' : 'null';
    return '  ('
      + sqlString(item.codeHash) + ', '
      + sqlString(item.planId) + ', '
      + String(item.quotaAmount) + ', '
      + sqlString(item.note || null) + ', '
      + exp
      + ')';
  });
  return [
    '-- Generated membership_codes batch (hashes only; keep plaintext codes private)',
    'insert into public.membership_codes (code_hash, plan_id, quota_amount, note, expires_at)',
    'values',
    values.join(',\n'),
    'on conflict (code_hash) do nothing;',
  ].join('\n');
}

function parseArgs(argv) {
  const out = { plan: 'starter', quota: 50, count: 10, note: '', expires: null, outSql: '', outCodes: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--plan' && next) { out.plan = next; i += 1; }
    else if (arg === '--quota' && next) { out.quota = Number(next); i += 1; }
    else if (arg === '--count' && next) { out.count = Number(next); i += 1; }
    else if (arg === '--note' && next != null) { out.note = next; i += 1; }
    else if (arg === '--expires' && next) { out.expires = next; i += 1; }
    else if (arg === '--out-sql' && next) { out.outSql = next; i += 1; }
    else if (arg === '--out-codes' && next) { out.outCodes = next; i += 1; }
  }
  return out;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  const batch = generateBatch(opts);
  const sql = buildInsertSql(batch);
  const plaintextLines = batch.map((item) => item.code).join('\n') + '\n';

  if (opts.outCodes) {
    writeFileSync(opts.outCodes, plaintextLines, { mode: 0o600 });
    console.error('Saved plaintext codes to ' + opts.outCodes + ' (DO NOT commit to git)');
  }
  if (opts.outSql) {
    writeFileSync(opts.outSql, sql + '\n', 'utf8');
    console.error('Saved SQL to ' + opts.outSql);
  }

  console.log('=== PLAINTEXT CODES (give to paying users; DO NOT commit) ===');
  console.log(plaintextLines.trim());
  console.log('\n=== SUPABASE SQL (run in SQL Editor) ===');
  console.log(sql);
}
