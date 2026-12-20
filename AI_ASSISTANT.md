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


# Evolução — fases 2 a 13
- Consultas: registro de ferramentas permitidas, agentes por domínio, resultados parciais quando uma ferramenta falha.
- Conversas: histórico separado por sessão, continuação contextual curta e opção para desativar contexto. Limpeza cancela propostas pendentes da conversa.
- Finanças e saúde: períodos explícitos, comparação mês atual parcial/mês anterior completo, orçamentos, registros de treino e nutrição. Nenhuma dieta ou prescrição é gerada.
- Biblioteca: métricas de leitura e descoberta por catálogo externo, sem armazenar conteúdo dos livros no código.
- Produtividade: foco concluído sem duplicar intervalos sobrepostos, tarefas e planejamento semanal consultivo.
- Apresentação: respostas estruturadas, gráfico financeiro, evidências e cópia de resposta.
- Briefing: resumo sob demanda de registros reais, sem chamadas do Gemini.
- Ditado: reconhecimento opcional do navegador, mediante confirmação, com edição antes de enviar. O navegador pode usar reconhecimento remoto; o app não envia diretamente áudio ao Gemini.
- Segurança: limites por IP e conta, validação estrita, cache temporário de até 100 classificações genéricas (5 minutos) e orçamento de chamadas por processo.

## Configuração do orçamento
`GEMINI_MAX_REQUESTS_PER_MINUTE=5` (0–60) e `GEMINI_MAX_REQUESTS_PER_DAY=100` (0–10000). Janelas móveis, por processo; zero impede novas chamadas, mas não é garantia de custo zero para outros serviços ou instâncias. O cache não armazena identificação, mensagens ou registros pessoais. A API mantém o fallback determinístico.

## Migrações e limitações
Migrações aditivas `20261220030000_assistant_conversations` e `20261220031000_assistant_presentation`. Aplicar apenas após validação final em ambiente de teste. Não há memória persistente de preferências pessoais, streaming de tokens ou novas notificações agendadas por IA. O ditado depende de suporte e permissão no navegador.
