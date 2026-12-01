# Fase 25 — Ações compostas

## Objetivo
Um único pedido pode gerar até 5 ações permitidas em uma única proposta.

Exemplo:
“Crie uma tarefa para treinar amanhã às 18h e coloque também no calendário.”

Prévia:
1. Criar tarefa “Treinar”
2. Criar evento “Treinar”

Nenhum dado é gravado antes da confirmação.

## Atomicidade
Ao confirmar, todas as ações são executadas dentro de uma única `prisma.$transaction`.

Se qualquer ação:
- falhar na validação;
- tiver payload inválido;
- não for suportada;
- ou ocorrer erro de banco;

a transação inteira é revertida. Não existe execução parcial.

## Compatibilidade
A mesma tabela `AssistantActionProposal` da Fase 24 é reutilizada. O `payloadJson` passou a usar:
```json
{
  "version": 2,
  "actions": [
    {"actionType":"create_task","payload":{}},
    {"actionType":"create_calendar_event","payload":{}}
  ]
}
```
Propostas antigas da Fase 24 continuam compatíveis.

## Limites
- máximo: 5 ações por proposta;
- expiração: 15 minutos;
- somente create_task, create_financial_transaction e create_calendar_event;
- sem delete;
- sem update;
- confirmação explícita obrigatória;
- `userId` sempre vem da sessão.

## Custo
O fluxo local-first para consultas continua igual. Gemini só entra em pedidos que exigem interpretação externa.
