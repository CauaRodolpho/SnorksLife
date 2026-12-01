# LifeTracker — Privacidade, Exportação e Backup

## Exportação do usuário
`GET /api/privacy/export?format=json` exporta uma cópia abrangente dos dados ativos da conta.
`GET /api/privacy/export?format=csv&module=finance|workouts|nutrition|habits|tasks|goals|calendar` exporta uma área em CSV.

O export não inclui:
- `passwordHash`;
- chaves privadas VAPID;
- secrets do servidor;
- chaves `auth`/`p256dh` das PushSubscriptions.

## Exclusão de conta
`DELETE /api/privacy/account` exige:
```json
{"password":"senha-atual","confirmation":"EXCLUIR"}
```

A deleção de `User` usa relações `onDelete: Cascade`, removendo os registros relacionados do banco ativo.

### Backups
Excluir do banco ativo não apaga automaticamente cópias antigas que já estejam em backups. Em produção, defina uma política real de retenção (por exemplo, backups criptografados com expiração automática) e documente-a na Política de Privacidade.

## Backup operacional
Os scripts `scripts/backup-postgres.sh` e `scripts/restore-postgres.sh` usam `pg_dump`/`pg_restore`.

Exemplo:
```bash
DATABASE_URL="postgresql://..." BACKUP_DIR="/backups" ./scripts/backup-postgres.sh
DATABASE_URL="postgresql://..." ./scripts/restore-postgres.sh /backups/lifetracker-....dump
```

Backups devem ser criptografados, ter acesso restrito e ser testados periodicamente com restore.

## LGPD
Esta implementação fornece recursos técnicos úteis para portabilidade e exclusão, mas não substitui uma Política de Privacidade, definição de base legal, registros de tratamento, canal do titular e demais obrigações aplicáveis.
