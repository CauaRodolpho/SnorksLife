# Fase 28 — Insights determinísticos

O motor compara períodos equivalentes sem usar IA externa.

## Regras iniciais
- Financeiro: compara despesas dos últimos 7 dias com os 7 anteriores; alerta a partir de ±20%.
- Treinos: compara quantidade semanal quando existe base anterior mínima.
- Hábitos: compara conclusões semanais; alerta a partir de ±25% quando há dados suficientes.
- Tarefas: destaca acúmulo de 3+ atrasadas ou caixa totalmente em dia.
- Metas: identifica metas abaixo de 25% após mais de 30 dias.

## Princípio
Sem amostra suficiente, nenhum insight é mostrado. O sistema prefere silêncio a criar conclusões frágeis.

## API
GET `/api/insights`

Nenhuma tabela nova é necessária: os insights são calculados sob demanda a partir das tabelas originais.
