# LifeTracker — Segurança e Produção (Fase 33)

## Controles adicionados/reforçados

### Sessão
- JWT HS256 com `issuer` e `audience` explícitos.
- `JWT_SECRET` mínimo de 48 caracteres.
- Cookie `httpOnly`.
- Cookie `secure` em produção.
- `SameSite=Strict` em produção.
- Expiração de sessão em 7 dias.

### CSRF / origem
Operações `POST`, `PUT`, `PATCH` e `DELETE` passam por `verifyWriteOrigin`.
Em produção, o header `Origin` precisa corresponder exatamente à origem de `CLIENT_URL`.

### Rate limiting
- Autenticação: 10 tentativas / 15 min / IP.
- API: 180 requisições / min / IP.
- Buckets expirados são limpos periodicamente.
- Há limite interno para crescimento do mapa em memória.
- Respostas 429 incluem `Retry-After`.

Para múltiplas instâncias em produção, substituir o limiter em memória por um store compartilhado (ex.: Redis) antes de escalar horizontalmente.

### Headers
API:
- nosniff
- DENY frame
- no-referrer
- Permissions-Policy
- COOP
- CORP
- no-store
- HSTS em produção

Nginx:
- CSP
- X-Frame-Options
- nosniff
- Permissions-Policy
- server tokens off
- limite de corpo de 2 MB

### Ambiente
Produção recusa:
- `CLIENT_URL` sem HTTPS;
- JWT secret de exemplo;
- JWT secret menor que 48 caracteres.

`TRUST_PROXY` é explícito:
- local: `0`
- compose/reverse proxy confiável: `1`

## Checklist antes do deploy

- [ ] `NODE_ENV=production`
- [ ] `CLIENT_URL=https://...`
- [ ] gerar `JWT_SECRET` aleatório com alta entropia
- [ ] gerar VAPID próprio
- [ ] armazenar `GEMINI_API_KEY` somente como secret do backend
- [ ] PostgreSQL sem porta pública
- [ ] HTTPS/TLS ativo no proxy externo
- [ ] backup criptografado e restore testado
- [ ] `pnpm check` passando
- [ ] migrations aplicadas com `prisma migrate deploy`
- [ ] revisar logs e garantir ausência de secrets
- [ ] testar login/logout e exclusão de conta em produção
- [ ] testar Web Push no domínio HTTPS

## Observações
O Content-Security-Policy atual permite `style-src 'unsafe-inline'` por causa do stack de estilos existente. Remover essa exceção futuramente exige validar todos os estilos gerados/runtime.

HSTS só deve ser servido ao navegador quando o domínio já opera corretamente por HTTPS.
