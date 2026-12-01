# Fase 29 — Insights Proativos

## Objetivo
Executar o motor determinístico da Fase 28 automaticamente e criar notificações apenas para padrões de atenção importantes.

## Padrões proativos
- aumento relevante de gastos;
- queda de treinos, incluindo queda por dois períodos consecutivos;
- queda de consistência dos hábitos;
- 3+ tarefas atrasadas;
- metas antigas com pouco progresso.

## Pipeline
Notification Scheduler
→ buildInsights(userId)
→ filtra warnings importantes
→ calcula fingerprint do estado
→ Notification
→ infraestrutura de Web Push existente

## Antispam
O fingerprint contém o ID do insight e seu estado (métrica + comparação). Enquanto o padrão permanecer exatamente igual, a constraint única de Notification impede duplicação.

Se os dados mudarem significativamente, um novo estado pode gerar uma nova notificação.

## Privacidade e custo
Nenhum dado é enviado ao Gemini. O cálculo é local no backend e não consome tokens.

## Banco
Nenhuma migration nova. A implementação reutiliza `Notification` e as tabelas dos módulos.
