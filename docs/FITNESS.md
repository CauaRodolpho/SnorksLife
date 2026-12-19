# SnorksLife Fitness — fichas e evolução

Planejamento semanal persistente, fichas editáveis e registro opcional de peso informado pelo usuário. Uma ficha inicia treino guiado com uma série vazia por exercício, sem inventar cargas, repetições ou conclusões; é possível adicionar séries antes de salvar. O histórico de peso usa medições reais, com um registro por data (salvar a mesma data atualiza o valor). Não há prescrição, meta automática ou avaliação corporal.

# SnorksLife Fitness — primeira entrega

## Fluxos

- **Registrar treino:** mantém o formulário manual existente.
- **Iniciar treino:** sessão guiada com seleção de nomes de exercícios, entrada de repetições/carga, marcação explícita e cronômetro de descanso.
- **Repetir treino:** reutiliza o nome, os exercícios e a quantidade de séries de um registro anterior sem copiar cargas, repetições, IDs ou conclusões.
- **Evolução por exercício:** consulta os dez registros concluídos mais recentes a partir do histórico da conta. A comparação normaliza acentos, espaços e caixa, não identifica sinônimos.

O catálogo inicial tem 32 nomes comuns escritos para o projeto; é uma sugestão de preenchimento, não um plano de treino ou prescrição. O usuário também pode escrever exercícios próprios. Não foram importados código ou imagens do openGym.

## Persistência

A sessão só envia séries marcadas como concluídas. Exercícios sem séries concluídas não entram no payload. O registro utiliza a API de treinos existente, com validação e isolamento por usuário em PostgreSQL. Não há migration nesta entrega. Números anteriores não são usados como se fossem dados novos.

O cronômetro usa um prazo absoluto para calcular o tempo restante, inclusive após atraso de execução de timers em uma aba em segundo plano. A sessão em andamento é temporária; fechar a janela descarta o rascunho, e não há sincronização offline nem alerta em segundo plano garantido.

## Validação

Testes unitários de repetição, filtragem de séries, histórico e cronômetro em `server/src/__tests__/workout-session.test.ts`, executados pela suíte Vitest existente. Teste manual esperado: iniciar um treino, marcar uma série, salvar, recarregar e localizar seu histórico; repetir sem herdar valores e conferir que a duração e as métricas refletem o que foi registrado.

## Evolução planejada

1. Fichas persistentes, organização semanal e seleção por grupo muscular.
2. Histórico de peso corporal e gráficos, com consentimento e exportação.
3. Mídia de exercícios com licença adequada e recursos offline com sincronização segura.
4. Library: catálogo remoto de obras autorizadas, favoritos, progresso, EPUB/PDF, audiolivros e notas.
5. Finance: orçamento, recorrências e metas.
6. Productivity: gerenciamento de tempo, estudos e integrações entre módulos.

Não há promessa de disponibilidade permanente de APIs gratuitas. Cada módulo terá validação separada antes de publicar.


## Atualização desta fase

Fichas persistentes e histórico de peso foram implantados no código da branch. Mídia licenciada e sincronização offline continuam planejadas. A rota usa sessão verificada, validação Zod, isolamento, exportação JSON e exclusão em cascata; testar o fluxo no navegador antes de liberar.

## Catálogo visual

A rota /workouts abre o catálogo com 32 exercícios, filtros e 23 demonstrações de duas posições. Os 46 PNGs em public/exercises são os originais não modificados de Everkinetic (Greg Priday), licenciados sob CC BY-SA 4.0. Fonte: https://github.com/everkinetic/data. Licença: https://creativecommons.org/licenses/by-sa/4.0/. Exercícios sem ilustração exibem aviso explícito. As duas posições são referências estáticas alternadas por botão, não GIFs nem avaliação técnica. O histórico e as fichas permanecem disponíveis.

## Evolução de 19/12/2026
44 exercícios, 35 com duas posições alternáveis (70 imagens originais). Filtro por equipamento, fichas com metas e ordem editável, tela inicial com treino do dia, duração automática, rascunho explícito na conta e evolução por carga/volume e peso. Metas nunca são copiadas como resultados. Apenas séries concluídas entram nas métricas de volume. Rascunho é único por conta e requer salvar explicitamente; sem sincronização offline. As duas poses não são vídeo contínuo nem prescrição.

Catálogo pessoal com favoritos e exercícios próprios, módulo de cardio com duração e distância opcionais conforme informação do usuário, calendário mensal de musculação. Cardio usa registros separados e não é somado ao volume de musculação.
