#!/usr/bin/env sh
set -eu

ENV_FILE="${1:-.env.production.compose}"

echo "1/5 Validando ambiente..."
node scripts/validate-prod-env.mjs "$ENV_FILE"

echo "2/5 Executando preflight..."
pnpm preflight

echo "3/5 Subindo stack de produção..."
docker compose --env-file "$ENV_FILE" -f compose.prod.yml up -d --build

echo "4/5 Verificando containers..."
docker compose --env-file "$ENV_FILE" -f compose.prod.yml ps

APP_URL="$(grep '^APP_URL=' "$ENV_FILE" | cut -d= -f2-)"
echo "5/5 Executando smoke test em $APP_URL..."
APP_URL="$APP_URL" node scripts/smoke-test.mjs

echo "Deploy concluído."
