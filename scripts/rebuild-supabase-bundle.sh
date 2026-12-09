#!/usr/bin/env bash
# Rebuild auth/vendor/supabase-js.bundle.js (pin @supabase/supabase-js@2.119.2).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKDIR="${ROOT}/auth"
BUNDLE="${WORKDIR}/vendor/supabase-js.bundle.js"
ENTRY="${WORKDIR}/vendor/supabase-js-entry.mjs"
mkdir -p "${WORKDIR}/vendor"
cat >"${ENTRY}" <<'EOF'
export * from "@supabase/supabase-js";
EOF
(cd "${WORKDIR}" && npm install --no-save "@supabase/supabase-js@2.119.2" "esbuild@0.28.2")
(cd "${WORKDIR}" && npx esbuild "${ENTRY}" \
  --bundle \
  --format=esm \
  --platform=browser \
  --outfile="${BUNDLE}")
rm -f "${ENTRY}"
echo "Wrote ${BUNDLE}"
sha256sum "${BUNDLE}"
echo "Expected sha256: 9bef7111b43550b7248b408c0ab8f1253dc24abfb4d15f3438b8346c4e2eb6e9"