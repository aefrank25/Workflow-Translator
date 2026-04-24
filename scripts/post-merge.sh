#!/bin/bash
set -e
pnpm install --frozen-lockfile

# Remove duplicate emails before applying the unique index.
# Keeps the earliest row (lowest id) for each email address.
if [ -n "$DATABASE_URL" ]; then
  psql "$DATABASE_URL" -c "
    DELETE FROM captured_emails
    WHERE id NOT IN (
      SELECT MIN(id) FROM captured_emails GROUP BY email
    );
  " 2>/dev/null || true
fi

pnpm --filter db push
