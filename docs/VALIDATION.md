# Validação da entrega de portfólio

Data: 03/12/2026 (America/Sao_Paulo). Este registro descreve execuções reais desta rodada. Estado remoto de CI e revisão visual são registrados separadamente da validação local.

## Executado e aprovado localmente

| Verificação | Resultado |
|---|---|
| Preflight | Tipos frontend/API, builds, budget de chunks e scanner aprovados |
| Vitest | 48 testes em 9 arquivos |
| Testes Node | 5 testes: 2 de smoke e 3 de proteção contra carga/ensaio em destino indevido |
| Integração real | 28 verificações, incluindo isolamento, transações, exportação e exclusão |
| Recuperação | 11 verificações, incluindo hash, concorrência, uso único e revogação |
| Migrations | Sete migrations aplicadas em base local vazia |
| Backup drill | Dump customizado, restauração e leitura de sentinela aprovados |
| Carga local | 120 leituras HTTP com zero falhas no cenário abaixo |

Integração, recuperação e carga usaram PostgreSQL 17.12 em Docker local descartável. Não foram utilizados dados, credenciais ou carga de usuários reais. Os testes removem suas próprias contas; o ensaio de backup cria e remove duas bases de sentinela separadas.

## Carga controlada — uma amostra

Dataset: uma conta sintética, 100 tarefas, 100 transações e 20 hábitos. Processo quente, localhost, leituras alternando tarefas/dashboard/analytics. Rate limit mantido. Sem TLS, latência externa, Gemini, push ou teste de saturação.

| Concorrência | Requests | Falhas | p50 | p95 | Requests/s |
|---|---:|---:|---:|---:|---:|
| 1 | 40 | 0 | 9,82 ms | 22,14 ms | 72,72 |
| 4 | 40 | 0 | 25,56 ms | 44,10 ms | 139,46 |
| 8 | 40 | 0 | 53,17 ms | 92,81 ms | 138,49 |

Fonte: [JSON agregado com ambiente](evidence/local-load.json). Uma execução pequena não estima usuários simultâneos suportados em produção. Não generalizar estes números para o Render/Neon ou para escritas concorrentes.

## CI, publicação e interface

CI remota concluída com success no commit c95d95fbabb130454cf8f01745b928a2c287a1d6: https://github.com/CauaRodolpho/Lifetracker/actions/runs/47246693862. Workflow de amostra diária configurado; ainda não foi observado um disparo agendado. Não usa credenciais de produção.

Vercel confirmou READY para a aplicação (c95d95f) e para o portfólio (e4488a7). Smoke HTTPS aprovou frontend, health, ready/banco, manifesto e service worker. No navegador, a demo permitiu concluir uma atividade, refletir uma conclusão na revisão, consultar finanças fictícias e reiniciar para zero. O estudo de caso foi observado com largura efetiva 390 px e scrollWidth 375, sem overflow horizontal. É emulação, não teste em aparelho físico.

O portfólio foi compilado, passou em TypeScript e ESLint nos dois arquivos alterados. Card, modal, ilustrações e link para o estudo de caso foram conferidos no site publicado. O banco local foi conferido com zero contas após os testes e o contêiner foi encerrado.

As prévias SVG são ilustrações com dados fictícios. Ainda não houve gravação de vídeo com o autor. O roteiro está no estudo de caso. O guia de entrevista foi preparado, mas a explicação pelo responsável precisa de prática humana.

## Limites que permanecem

Sem cobertura percentual medida, pentest independente, certificação de acessibilidade ou teste humano de retenção. Sem backup automático de produção, RPO/RTO medidos ou monitoramento contínuo com paging. Revisão jurídica, marca, testes em dispositivos físicos, Gemini e push reais continuam pendentes.
