# Fase 23 — Gemini Function Calling com ferramentas seguras

## Estratégia de custo
1. Interpretador local primeiro: custo de IA zero.
2. Se a pergunta não for reconhecida, Gemini Function Calling escolhe ferramentas.
3. Se nenhuma ferramenta for escolhida, cai no classificador simples da Fase 22.1.
4. Banco e cálculos permanecem no backend.

## Ferramentas permitidas
- `get_finance_summary`
- `get_workout_summary`
- `get_habit_summary`
- `get_task_summary`
- `get_goal_summary`
- `get_nutrition_summary`
- `get_calendar_summary`

Cada ferramenta recebe apenas `days` (1 a 90). O usuário autenticado (`userId`) nunca é escolhido pelo modelo; o backend injeta o usuário da sessão.

## Segurança
Gemini não recebe conexão, SQL, credenciais ou Prisma Client.
Ele retorna somente o nome da função e argumentos permitidos.
O backend valida contra uma allowlist antes de executar.
Nesta fase, todas as ferramentas são somente leitura.

## Perguntas combinadas
Exemplos:
- “Como foi minha semana no geral?”
- “Como estão minhas finanças e tarefas?”
- “Compare meus treinos e hábitos desta semana.”
- “Me dê uma visão de metas, tarefas e agenda para os próximos dias.”

O Gemini pode selecionar várias funções; o backend executa cada uma e compõe a resposta final a partir dos resultados reais.

## Privacidade
Nesta fase, somente a pergunta original é enviada ao Gemini. Os resultados das ferramentas não são reenviados ao modelo; a composição final é feita no backend, reduzindo exposição de dados e consumo de tokens.
