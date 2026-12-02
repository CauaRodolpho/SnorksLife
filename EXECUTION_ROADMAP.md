# Roadmap — execução e evidências

Data: 01/12/2026. Base: fase 35 existente. Nenhum deploy externo foi executado.

## Resultado por etapa

| Etapa | Estado | Evidência e limite |
|---|---|---|
| 1 — Base | Concluída | Git inicializado; pnpm 11.25.0 fixado; workspace e lockfile; instalação congelada aprovada; segredos locais ignorados |
| 2 — Compilação | Concluída | Typechecks web/API, builds web/API e bundle budget aprovados |
| 3 — Banco | Concluída em banco descartável | Prisma Client gerado; seis migrations aplicadas e status atualizado; API compilada inicia; health/readiness 200; rota privada 401 |
| 4 — Segurança | Correções críticas validadas | Propostas atômicas, revogação após senha, push restrito, CSV neutralizado, logs redigidos; testes de concorrência e isolamento; limites descritos em SECURITY.md |
| 5 — Funcionalidades | API principal validada; E2E parcial | CRUDs e isolamento de duas contas testados; navegador validou cadastro, onboarding pulado, sessão, criação e recarga de tarefa. Outras telas ainda precisam de E2E completo |
| 6 — IA e automações | Caminhos locais validados; provedores pendentes | Local-first, timeout, rate limit, histórico recente, rotinas transacionais, recuperação no mesmo dia e retry. Gemini real e push exigem configuração do proprietário |
| 7 — Mobile/PWA | Melhorias implementadas; validação parcial | Sete modais compartilham foco/Escape; navegador validou tarefas em 320/375/1440 px, tema claro/escuro e retorno do foco. Instalação Android, atualização com múltiplas abas e offline em dispositivo não aprovados |
| 8 — Documentação/deploy | Preparada; imagem Docker pendente | README/segurança/deployment atualizados; Vercel e Render preparados; Compose config aprovado. Build da imagem encontrou EAI_AGAIN no DNS do Docker ao acessar npm |
| 9 — Demonstração pública | Pendente | Repositório CauaRodolpho/Lifetracker definido; PR rascunho #1 aberto. Pendentes contas de hospedagem, PostgreSQL gratuito real, variáveis e validação HTTPS. Nenhuma URL pública disponível |

## Verificações finais executadas

- `pnpm preflight`: aprovado (typechecks, 35 testes Vitest, 2 testes Node de smoke, builds, bundle budget e scanner).
- `pnpm audit`: nenhum aviso conhecido após correções de Effect, Vitest e Tinypool.
- `scripts/api-integration.mjs`: 28 verificações aprovadas em PostgreSQL 17 descartável local.
- Seis migrations originais: aplicadas sem alteração no conteúdo SQL.
- API compilada: health 200, readiness 200 e proteção sem sessão 401.
- Compose: `docker compose --env-file .env.production.compose.example -f compose.prod.yml config --quiet` aprovado.
- Imagem API: tentativa real interrompida por `EAI_AGAIN registry.npmjs.org` dentro do Docker; não aprovada.
- Navegador: cadastro de conta sintética, sessão, navegação, criação/recarga de tarefa, Tab/Escape e foco, temas claro/escuro. Tela de tarefas com largura 320 px sem overflow horizontal observado.

A suíte de integração cria somente contas temporárias e remove somente os IDs criados por ela. O teste de falha de automação gera intencionalmente um erro de validação, confirma rollback e depois uma execução bem-sucedida. Isso não representa falha na suíte.

## Correções principais

- Import Analytics ajustado ao serviço existente; tipagem Vite; LoadingState e opcionais do chat.
- Tipos de rotas Express 5 validados em runtime; adaptador de handlers autenticados.
- Prisma gera imports `.js` e build usa NodeNext, resolvendo a falha real de inicialização.
- Versão de sessão derivada do hash da senha, sem adicionar migration.
- Confirmações/cancelamento com atualizações condicionais; rollback transacional dos efeitos.
- CSV protegido; limite monetário compatível com o inteiro em centavos.
- Push com validação de provedor e proteção de vínculo entre contas.
- Consultas conhecidas não chamam Gemini; ações explícitas mantêm preview; chamadas têm timeout.
- Histórico retorna mensagens recentes; vínculos resolvem registros concluídos e fora das opções recentes.
- Rotinas recuperam horários perdidos no mesmo dia; marcação e efeito são atômicos e permitem retry.
- Sete modais com foco/Escape; skip link; labels de controles de tarefas e assistente; movimento reduzido.
- Service worker limpa apenas caches do LifeTracker, não armazena API nem HTML de erro e não força ativação imediata.
- Build congelado e scanner Node; smoke verifica MIME e conteúdo, evitando falsos positivos HTTP 200.

## Pendências que impedem chamar a versão de produção aprovada

- Unificar dia/mês pelo fuso salvo do usuário em todos os módulos.
- Unicidade de conclusão diária de hábitos sob concorrência.
- Paginação de históricos e ampliação dos E2E/acessibilidade para todas as telas.
- Reconstrução de propostas pendentes após recarregar o chat; limpeza de vínculos órfãos.
- Logout não possui revogação individual de cópias do JWT; troca de senha revoga tokens anteriores.
- Limiter em memória; cron/worker durável ainda necessário para escala ou lembretes com garantia.
- Gemini, VAPID/push, Android, offline e HTTPS público ainda não validados.
- Rede/DNS do Docker precisa permitir o build; backups/restauração e política de privacidade precisam de operação real.

## Transparência de execução

Uma tentativa de edição em lote de logs falhou e esvaziou arquivos de serviços durante o trabalho. Eles foram restaurados do ZIP original e as correções desta sessão reaplicadas; typechecks, builds e testes completos passaram depois da recuperação. Nenhuma migration ou dado original foi alterado.

A entrega no GitHub usa uma branch separada de revisão; a main não é atualizada automaticamente. Nenhum deploy externo foi feito. Variáveis privadas foram criadas somente nos arquivos locais ignorados; seus valores não aparecem neste relatório.

## Entrega GitHub

PR rascunho: https://github.com/CauaRodolpho/Lifetracker/pull/1. Branch: codex/lifetracker-v1-audit. Main preservada. Banco proposto: Neon Free; nenhum recurso pago foi criado.


## Primeiros passos e apresentação do produto — 02/12/2026

- Etapa 1: ajuda contextual nas áreas, nomes Relatórios/Vínculos e esclarecimento de que os toggles controlam lembretes.
- Etapa 2: sugestões editáveis em hábitos, tarefas e metas; água, leitura, frequência de treinos, planejamento semanal, revisão de gastos e reserva financeira. Abrir uma sugestão não chama APIs de criação. Formulários existentes continuam exigindo confirmação.
- Etapa 3: cartão Comece por aqui no início, dispensável por conta neste navegador; ajuda sempre reaberta pelo menu ou Configurações.
- Etapa 4: apresentação guiada em /guide, escolha de interesse, explicações e revisão da sugestão. Sem dependência de Gemini e sem registros automáticos.
- Etapa 5: catálogo de explicações compartilhado entre interface e assistente. Perguntas de ajuda não acionam detectores de ações; consultas e propostas confirmáveis existentes preservadas.
- Etapa 6: 43 testes Vitest e 2 testes Node aprovados; typechecks web/API, builds web/API, bundle e scanner aprovados. O teste Node precisou executar com acesso ao localhost; não houve alteração no teste para contornar a restrição.
- Água: sugestão de rotina, sem quantidade clínica fixa; volume consumido continua no módulo Alimentação e água. Treino sugerido é um hábito de frequência, não uma sessão fictícia. Meta financeira é texto/progresso manual, sem transferência automática.
- Publicação e revisão visual ainda em execução no momento deste registro. Nenhuma migration ou dado existente alterado.

### Resultado da publicação e validação

- Versão funcional publicada: commit 3e8a7ca987cab7151986a7058c85e102f644c015. Vercel READY e Render Live confirmados.
- /guide abriu no navegador autenticado. Fluxo rotina → água → revisar → formulário preenchido → editar → criar do zero → cancelar validado, mantendo zero hábitos. Rascunhos de tarefa semanal e reserva financeira também abertos e cancelados; nenhum registro criado na conta existente.
- Conta sintética separada: 9 verificações HTTPS reais (cadastro, onboarding, ausência de registros automáticos, ajuda app.help sem proposta/IA externa, salvar/editar hábito, logout/login). Conta e registros de teste removidos por confirmação de identidade própria.
- Smoke público: frontend, health, ready, manifesto e service worker responderam 200 e passaram na validação de conteúdo.
- Correções de publicação: rota /guide incluída no envio; Prisma CLI passou a usar conexão direta Neon, com preferência por DIRECT_URL ou DATABASE_URL_UNPOOLED e derivação do hostname Neon quando necessário. Runtime mantém a conexão compartilhada DATABASE_URL. db:deploy consulta status primeiro e só aplica migrations se necessário. Executável do Prisma resolvido por prisma/build/index.js e validado localmente. SQL e migrations preservados.
- Layout desktop observado. O viewport solicitado de 375 px não foi aplicado pelo navegador integrado (largura observada 1105 px); não foi declarado teste mobile completo. Validação em aparelho Android/iPhone continua pendente.

