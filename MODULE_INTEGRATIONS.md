# Fase 31 — Integração entre módulos

## LifeLink
A Fase 31 introduz uma camada genérica de relações entre registros.

Tipos suportados:
- goal
- task
- habit
- workout
- event
- finance

Exemplos:
- Meta “Conseguir primeiro emprego” → Tarefa “Atualizar portfólio”
- Meta “Melhorar condicionamento” → Hábito “Treinar”
- Meta “Economizar R$ 5.000” → movimentações financeiras relacionadas
- Tarefa “Consulta” → Evento no calendário

## Por que uma tabela genérica
Evita adicionar `goalId`, `taskId`, `habitId` etc. em todas as tabelas e permite novas combinações sem migrations constantes.

## Segurança
Antes de criar uma conexão, o backend confirma que ambos os registros pertencem ao usuário autenticado.

## API
GET `/api/integrations`
GET `/api/integrations/options`
POST `/api/integrations`
DELETE `/api/integrations/:id`

## Dashboard
A Home agora mostra a quantidade de conexões existentes e aponta para o mapa de integrações.

## Banco
Migration: `20260818310000_life_links`.
