# LifeTracker V1.0 — Deploy Final

## Requisitos
- Node.js 20.19+ para comandos locais
- pnpm
- Docker + Docker Compose
- domínio com HTTPS
- PostgreSQL do `compose.prod.yml` ou equivalente compatível

## 1. Criar arquivo de produção
```bash
cp .env.production.compose.example .env.production.compose
```

Preencha:
```env
POSTGRES_DB=lifetracker
POSTGRES_USER=lifetracker
POSTGRES_PASSWORD=...
JWT_SECRET=...
APP_URL=https://lifetracker.seudominio.com
WEB_PORT=8080

VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:voce@seudominio.com

GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.1-flash-lite
TRUST_PROXY=1
```

Gemini é opcional. Sem a chave, o assistente mantém o modo local/fallback disponível.

## 2. Validar secrets/configuração
```bash
pnpm prod:validate
```

## 3. Rodar preflight
```bash
pnpm preflight
```

Isso executa typecheck, testes, builds, orçamento de bundle e segurança.

## 4. Subir produção
```bash
pnpm prod:up
```

A API executa `prisma migrate deploy` antes de iniciar.

## 5. HTTPS
O container web escuta HTTP internamente. Coloque um reverse proxy/TLS na frente dele, por exemplo infraestrutura já existente na VPS ou um proxy gratuito compatível com Let's Encrypt.

O domínio público configurado em `APP_URL` precisa usar HTTPS por causa de cookies Secure, PWA e Web Push.

## 6. Smoke test
```bash
APP_URL=https://lifetracker.seudominio.com pnpm smoke
```

Valida:
- frontend;
- `/api/health`;
- `/api/ready`;
- manifest;
- service worker.

Também existe o fluxo integrado:
```bash
pnpm deploy:compose
```

## 7. Pós-deploy manual
- criar uma conta nova;
- concluir onboarding;
- cadastrar tarefa, meta, finanças, treino e refeição;
- conferir dashboard e insights;
- testar Assistente;
- testar uma ação com confirmação;
- criar automação;
- testar exportação;
- testar PWA;
- testar Web Push;
- verificar mobile;
- revisar logs.

## Backup
Antes de atualizações futuras:
```bash
DATABASE_URL="postgresql://..." pnpm backup:db
```

Teste restauração em um ambiente separado periodicamente.

## Rollback
Código:
1. volte para a tag/commit estável;
2. reconstrua os containers.

Banco:
migrations Prisma devem ser tratadas como forward-only em produção. Não apague migrations aplicadas. Para desastre, restaure backup testado.

## Observabilidade mínima V1
Endpoints:
- `/api/health`: processo vivo;
- `/api/ready`: API + banco prontos.

Logs incluem `requestId` para erros internos.

## Status V1.0
A V1.0 inclui os módulos principais, PWA, Web Push, privacidade/exportação, Assistente, automações, insights, conexões entre módulos, segurança, testes e scripts de produção.
