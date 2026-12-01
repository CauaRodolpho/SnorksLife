# Fase 30 — Dashboard Inteligente

O dashboard agora agrega dados operacionais e o motor de insights para decidir o que merece atenção primeiro.

## Intelligence
A resposta de `/api/dashboard` inclui:
- `focusLevel`: low, medium ou high;
- `attentionScore`;
- quantidade de tarefas atrasadas;
- hábitos pendentes hoje;
- `primaryFocus`;
- até 3 insights de atenção.

## Prioridade
O backend prioriza:
1. tarefas atrasadas;
2. tarefas de hoje;
3. compromissos de hoje;
4. insights de atenção;
5. estado “dia sob controle”.

O score não usa IA e não inventa dados. É calculado com tarefas/eventos/hábitos/atrasos/insights reais.

## UI
A Home agora começa por:
- foco recomendado;
- nível de atenção;
- carga de hoje;
- alertas relevantes;
- ação “Resolver agora”;
- acesso ao Assistente.

Os cards históricos continuam abaixo para contexto.

## Banco
Nenhuma migration nova.
