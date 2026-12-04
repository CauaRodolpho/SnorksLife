# Matriz de evidências

Revisão de referência: 03/12/2026. Resultados desta rodada devem ser registrados em `VALIDATION.md`; contagens históricas permanecem em `BETA_READINESS.md` e não representam execução contínua.

| Afirmação defensável | Onde conferir | O que não comprova |
|---|---|---|
| Aplicação web/API/banco publicada | Link do README, `render.yaml`, `vercel.json`, smoke HTTPS | SLA, disponibilidade permanente ou capacidade ilimitada |
| Tipagem e builds verificáveis | `pnpm preflight`, TS configs, lockfile | Correção de todas as regras de negócio |
| 48 testes Vitest na referência anterior | `server/src/__tests__`, `pnpm test` | Percentual de cobertura; não medido |
| Smoke rejeita falso positivo de SPA | `scripts/smoke-test.test.mjs` | E2E visual completo |
| 28 verificações de integração | `scripts/api-integration.mjs` | Todos os endpoints e combinações de entrada |
| 11 verificações de recuperação | `scripts/readiness-integration.mjs` | Recuperação por e-mail ou pentest |
| CI executada com banco descartável | `.github/workflows/quality.yml` | Certificação de segurança ou execução contínua |
| Amostra diária de disponibilidade definida | `.github/workflows/availability.yml` | Monitoramento contínuo, paging, disponibilidade percentual |
| Ensaio de carga reproduzível | `scripts/local-load.mjs`, `evidence/local-load.json` | Quantidade de usuários suportados em produção |
| Dump/restauração de sentinela sintética | `scripts/backup-drill.mjs` | Backup de produção, criptografia ou RPO/RTO garantidos |
| Demonstração sem registros reais | `/demo`, `src/pages/DemoPage.tsx` | Fluxos privados completos ou dados vindos da API |
| Uso de IA explicitado | `AI_DEVELOPMENT.md`, código e commits | Prompt original integral ou produtividade mensurada |

## Critério de integridade

Não usar badges de CI verdes sem run aprovado; não somar verificações heterogêneas como uma taxa de cobertura; não anunciar percentuais de disponibilidade sem observação temporal. As medições locais incluem ambiente e cenário. A demonstração e suas imagens devem indicar dados fictícios.

O repositório pode estar privado. Um avaliador precisa de acesso autorizado ao código; publicar o estudo de caso não muda a visibilidade do GitHub.

Run remoto aprovado: [Quality and isolated integration](https://github.com/CauaRodolpho/Lifetracker/actions/runs/47246693862), referente ao commit c95d95f.
