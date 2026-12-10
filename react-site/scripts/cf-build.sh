#!/usr/bin/env bash
# Builds the site for Cloudflare Workers from this machine.
#
# OpenNext copies every variable in .env files into the Worker bundle. .env.local holds
# secrets plus local-only settings (SMTP_*, EMAIL_TEST_RECIPIENT, DATABASE_URL) that must
# not ship, so for the build it is swapped for a .env.production with only the public
# NEXT_PUBLIC_* values. Runtime secrets live in the Worker (wrangler secret put / bulk).
# The Sanity token is passed as a process variable: used to fetch content, not embedded.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env.local ]]; then
  exec npx opennextjs-cloudflare build
fi

BAK="$(mktemp)"
cp .env.local "$BAK"
restore() { mv "$BAK" .env.local; rm -f .env.production; }
trap restore EXIT

grep -E '^NEXT_PUBLIC_(SITE_URL|TURNSTILE_SITE_KEY|UMAMI_SCRIPT_URL|UMAMI_WEBSITE_ID|OTTO_FORT_THOMAS_CLINIC_ID|OTTO_INDEPENDENCE_CLINIC_ID)=' "$BAK" > .env.production || true
TOKEN="$(node -e 'const l=require("fs").readFileSync(process.argv[1],"utf8").split(/\r?\n/).find((x)=>x.startsWith("SANITY_API_WRITE_TOKEN="));let v=l?l.slice(23):"";if(/^["\x27].*["\x27]$/.test(v))v=v.slice(1,-1);process.stdout.write(v)' "$BAK")"
rm .env.local

SANITY_API_WRITE_TOKEN="$TOKEN" npx opennextjs-cloudflare build
