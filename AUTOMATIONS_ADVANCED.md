# Fase 27 — Rotinas avançadas

## Novos tipos
- `habit_reminder`
- `custom_reminder`

## Criação pelo Assistente
Exemplo:
“Todo segunda, quarta e sexta às 18h me lembre de treinar.”

Fluxo:
1. Gemini interpreta a recorrência.
2. Backend valida com `automationInputSchema`.
3. Uma proposta pendente é criada.
4. O usuário revisa e confirma.
5. Só então a `Automation` é criada.
6. Execuções futuras não usam Gemini.

## Segurança
- O assistente só pode criar automações.
- Não pode excluir/editar automações via IA nesta fase.
- Confirmação explícita obrigatória.
- `userId` vem da sessão.
- O payload é revalidado antes da criação.

## Recorrência
- `daily`: todos os dias.
- `weekly`: usa `daysOfWeek` com 0=domingo ... 6=sábado.
- Horário é salvo com `hour`, `minute` e `timezone`.

## Custo
Gemini pode ser usado uma vez para interpretar a criação da rotina; o scheduler recorrente é local e não usa IA.
