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

# Intelligence 3.0 — intenções e automações condicionais
O motor interpreta condições antes de consultar módulos, reconhecendo os formatos informais de leitura e tarefa (incluindo "pagian" e "flexão"). Consultas continuam locais. O fallback com texto livre foi removido na versão 4.0; o motor não envia mensagens originais ou dados privados ao Gemini.

A regra de leitura é uma proposta revisável. Após confirmação, cada registro manual de páginas na Biblioteca acumula progresso; a cada limiar cria uma tarefa, agrupando múltiplos ciclos do mesmo registro em uma tarefa com a contagem de ciclos na descrição. EPUB e livros físicos não têm página padronizada, portanto porcentagens do leitor não disparam regras. O usuário pode pausar ou excluir regras; páginas durante pausa não contam e tarefas anteriores permanecem. Registro idempotente por usuário e UUID, transação serializada, limite de 20 regras e 500 páginas por registro. Novos dados são exportados no JSON e excluídos junto da conta.

Uma resposta breve de atividade pode completar uma condição de leitura incompleta apenas quando a última resposta foi um esclarecimento na mesma conversa e o contexto está ligado.

Preferência de foco persistida em UserSettings (equilibrado, leitura, treino, estudo, organização), editável no assistente, usada no planejamento local. Nenhuma ação financeira ou agenda é gerada automaticamente pela regra. Outros tipos de gatilhos precisam de implementações futuras. Sem memória livre ou chat generalista ilimitado. Migração aditiva: 20261220043000_reading_rules.


## Intelligence 4.0 — conversa e privacidade
- A intenção conversacional é identificada antes dos agentes de consulta: saudações, agradecimentos, despedidas, cálculo básico, perguntas públicas reconhecidas, consultas explícitas aos registros e esclarecimento. Palavras isoladas não autorizam consulta.
- Gemini gera texto para categorias sociais ou tópicos públicos fixos, sem receber a mensagem do usuário. Perguntas públicas fora do vocabulário pedem esclarecimento: não é um chatbot de temas ilimitados.
- Follow-up de exemplo usa somente o tópico público previamente reconhecido na conversa autenticada. O histórico e a preferência de planejamento permanecem no PostgreSQL.
- Function calling fica restrito à função **select_modules**, retornando somente categorias previamente permitidas. Nenhuma escrita nem consulta individual é executada pelo provedor.
- Mantidos limites por processo, cache de classificação, timeout e cooldown. A presença de GEMINI_API_KEY indica configuração, não confirma disponibilidade nem cota. Sem chave, a saudação funciona localmente e perguntas públicas exibem indisponibilidade. Sem cobrança ativada por esta atualização.
- Não há nova migration. O gatilho condicional implementado continua sendo páginas lidas → tarefa; novos gatilhos exigem implementação e validação própria.

## Regras de atividade • 5.0
O assistente prepara uma proposta por 15 minutos. Exemplo: “A cada 30 flexões e 10 páginas, guardar R$ 10 no cofrinho”. Confirme a regra e acompanhe em Automações. Também é possível montar regras por formulário. O reconhecimento usa gramática local, com uma resposta complementar na mesma conversa. Não há chamadas externas para essas regras.

Novos treinos contam séries concluídas de flexões ou agachamentos reconhecidos. Páginas manuais e minutos inteiros de sessões de estudo encerradas podem ser combinados. Uma regra consome todas as condições de cada ciclo e preserva sobras. Registros editados ou excluídos não têm efeito retroativo. Editar a regra reinicia a contagem. Pausar conserva o progresso. Excluir mantém o histórico e as pendências.

Entre os resultados estão tarefas agrupadas por registro e sugestões de economia. Apenas a confirmação explícita em Automações incrementa o valor guardado de uma meta escolhida. Sem transferência bancária e sem lançamento de despesa. Até 20 regras, 50 pendências por vez e 30 resultados recentes. O histórico completo está na exportação JSON. A migração aditiva 20261220160000_activity_rules exige PostgreSQL e Prisma atualizado.

Também estão disponíveis conclusão de livros e metas, nova meta com título definido e indicação de outra obra do catálogo local ainda fora da estante. Reabrir e concluir novamente gera outro evento. Para reservar uma porcentagem, use como única condição um salário. O gatilho considera uma nova entrada pelo formulário financeiro com categoria ou descrição igual a “Salário”. Valores são arredondados para centavos. Alterações, recorrências e lançamentos por outras rotas não disparam esse gatilho.
