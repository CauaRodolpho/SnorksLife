# Fase 24 — Ações controladas do Assistente

## Ações disponíveis
- Criar tarefa
- Registrar receita/despesa
- Criar evento no calendário

## Fluxo obrigatório
1. Usuário pede uma ação.
2. Gemini extrai somente os campos da ação permitida.
3. Backend valida com os mesmos schemas Zod dos módulos.
4. Uma `AssistantActionProposal` é salva como `pending`, com expiração de 15 minutos.
5. Frontend mostra uma pré-visualização.
6. Somente o botão Confirmar chama o endpoint de execução.
7. Backend consulta novamente a proposta, valida status/expiração e executa em transação.
8. Proposta vira `executed`.

Cancelar muda para `cancelled`. Expirada vira `expired`.

## Segurança
- Gemini nunca executa escrita diretamente.
- `userId` vem da sessão, nunca dos argumentos do modelo.
- Allowlist fechada de 3 ações.
- Sem delete/update na Fase 24.
- Confirmação é obrigatória.
- A execução usa transação e status para reduzir risco de duplicação.
- Payload é revalidado antes de gravar.

## Endpoints
- `POST /api/assistant/ask` pode retornar `actionProposal`.
- `POST /api/assistant/actions/:id/confirm`
- `POST /api/assistant/actions/:id/cancel`

## Exemplos
- “Crie uma tarefa para revisar o portfólio amanhã.”
- “Registre R$ 50 de mercado como despesa hoje.”
- “Adicione consulta médica amanhã às 15h no calendário.”
