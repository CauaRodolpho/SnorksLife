# Assistente LifeTracker — Fase 21

O assistente atual é determinístico: interpreta um conjunto controlado de intenções e executa consultas reais no PostgreSQL.

## Perguntas suportadas
- Quanto gastei este mês?
- Quanto recebi este mês?
- Qual é meu saldo?
- Quantas vezes treinei este mês?
- Qual foi meu último treino?
- Quais hábitos estão pendentes?
- O que tenho para hoje?
- Quais tarefas estão atrasadas?
- Quais metas estão em andamento?
- Como está minha nutrição hoje?
- Quais são meus próximos compromissos?

## Regra de confiança
Quando a pergunta não mapeia com segurança para uma consulta conhecida, o assistente responde que ainda não consegue responder. Ele não produz números estimados ou inventados.

## Histórico
`AssistantMessage` persiste perguntas e respostas. A exportação de privacidade inclui esse histórico e a exclusão da conta o remove por cascade.

## Próxima evolução
Um modelo de linguagem pode futuramente ser usado somente para classificar/intrepretar linguagem natural e gerar explicações a partir de um pacote de dados estruturado. As consultas e cálculos devem continuar no backend para manter rastreabilidade.
