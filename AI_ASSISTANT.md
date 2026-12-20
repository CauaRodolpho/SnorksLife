# SnorksLife Intelligence 2.0 — Fundação (Fase 1)

## Arquitetura
- `intelligence/context/safe-query.ts`: sinais de domínio, período e intenção explícita.
- `intelligence/providers/gemini.provider.ts`: cliente único, entrada e saída validadas, limite local (5 chamadas/minuto por processo), timeout e cooldown de 30s após falha.
- `intelligence/tools/local-actions.ts`: extração local de comandos estruturados em português; nenhum título, valor, nome, data pessoal ou registro sai do backend.
- `services/assistant-tool-router.service.ts`: consultas por domínio usando Prisma e identificador da sessão; uma chamada externa no máximo, apenas para priorizar uma consulta ambígua de múltiplos módulos.
- `controllers/assistant.controller.ts`: consulta local, confirmação explícita para ações e fallback sem IA; histórico permanece no PostgreSQL.

## Privacidade e custos
A API gratuita recebe somente categorias fixas (ex.: finance/workout), período genérico e indicador de resumo. Não recebe perguntas originais, histórico, credenciais ou resultados de consultas. O modelo não pode adicionar categorias fora dos sinais projetados. Não há chamadas automáticas para cadastros, automações ou consultas simples. A configuração `GEMINI_API_KEY` e `GEMINI_MODEL` segue exclusivamente no backend; sem chave, o assistente continua local. O limite interno é conservador por processo; não substitui cotas do Google ou um limite distribuído.

## Comandos suportados nesta fundação
- Crie uma tarefa para estudar amanhã às 18h.
- Registre R$ 50 de mercado como despesa hoje.
- Crie uma tarefa para treinar amanhã às 18h e coloque também no calendário.
- Toda segunda, quarta e sexta às 18h me lembre de treinar.

A gramática local é deliberadamente limitada: comandos não reconhecidos retornam exemplos, sem inventar dados. Eventos exigem dia e horário. Horários relativos usam America/Sao_Paulo. Propostas antigas mantêm a validação e confirmação existentes; não há alterações de schema, dependências ou banco. Comparações históricas ainda não implementadas retornam esclarecimento, evitando atribuir o mês atual ao anterior.

## Próximas fases
Memória contextual e sessões, ferramentas de todos os módulos, planejamento integrado, visualização e sugestões proativas. Fase 1 preserva as rotas e contratos do assistente; melhorias de escopo avançam após testes de integração.
