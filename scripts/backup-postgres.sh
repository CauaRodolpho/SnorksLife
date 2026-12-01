#!/usr/bin/env sh
set -eu
: "${DATABASE_URL:?DATABASE_URL é obrigatório}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
FILE="$BACKUP_DIR/lifetracker-$STAMP.dump"
pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" > "$FILE"
echo "Backup criado: $FILE"
