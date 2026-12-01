#!/usr/bin/env sh
set -eu
: "${DATABASE_URL:?DATABASE_URL é obrigatório}"
: "${1:?Informe o caminho do arquivo .dump}"
pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$DATABASE_URL" "$1"
echo "Restore concluído."
