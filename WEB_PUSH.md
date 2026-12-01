# LifeTracker Web Push — Fase 19

## 1. Gerar VAPID
```bash
pnpm --dir server vapid:generate
```

Copie as chaves para `server/.env` no desenvolvimento ou para os secrets do ambiente de produção.

```env
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@seu-dominio.com
PUSH_SYNC_INTERVAL_MS=300000
```

A chave privada VAPID nunca deve ser enviada ao frontend.

## 2. Banco
A migration `20260818190000_push_subscriptions` cria `PushSubscription`.

```bash
pnpm --dir server prisma:generate
pnpm --dir server db:deploy
```

## 3. Fluxo
1. Usuário abre Configurações e clica em “Ativar neste dispositivo”.
2. O navegador pede permissão.
3. `PushManager.subscribe()` gera uma subscription.
4. O frontend envia endpoint + chaves públicas da subscription à API.
5. A API persiste em `PushSubscription`.
6. O scheduler sincroniza alertas reais.
7. Quando um novo alerta é criado, `web-push` o entrega aos dispositivos inscritos.
8. O Service Worker exibe a notificação e abre a rota correta quando clicada.

## Segurança
- `VAPID_PRIVATE_KEY` fica somente no backend.
- Endpoints expirados (404/410) são removidos automaticamente.
- Push não substitui a central interna de notificações.
- Em produção use HTTPS.

## Escala
O scheduler interno é adequado para uma instância inicial. Em múltiplas instâncias, mova o agendamento para um único worker/cron/queue para evitar trabalho duplicado.
