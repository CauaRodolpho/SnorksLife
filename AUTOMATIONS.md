# Fase 26 — Automações internas

## Tipos iniciais
- `create_task`: cria uma tarefa recorrente.
- `weekly_summary`: calcula um resumo dos últimos 7 dias e cria uma notificação interna.

## Scheduler
O backend verifica automações habilitadas a cada 30 segundos.
A execução usa horário local da automação via `Intl.DateTimeFormat(..., { timeZone })`.

`lastRunKey` impede a mesma automação de executar duas vezes no mesmo horário agendado.

## Custos
Depois que a automação é criada, sua execução não chama Gemini nem qualquer API paga.

## Observação para escala
O scheduler atual é adequado para uma instância da API. Em múltiplas instâncias, use um worker/cron único ou um mecanismo de lock distribuído para evitar corridas entre processos.

## Resumo semanal
O resumo é determinístico e calcula:
- treinos;
- conclusões de hábitos;
- tarefas concluídas;
- metas concluídas;
- receitas e despesas.

Ele é salvo como `Notification` e pode aproveitar o Web Push já existente.

## Endpoints
- GET `/api/automations`
- POST `/api/automations`
- PUT `/api/automations/:id`
- PATCH `/api/automations/:id/toggle`
- DELETE `/api/automations/:id`
