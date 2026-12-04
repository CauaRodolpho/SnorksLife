> Ritunexo é o novo nome do projeto anteriormente chamado LifeTracker. A mudança de marca não altera a autoria, as contas ou os registros existentes. Identificadores técnicos antigos são mantidos por compatibilidade. Pesquisa de nome na web não equivale a registro de marca.

# Ritunexo

Ritunexo centraliza finanças, treinos, alimentação, hábitos, tarefas, metas e agenda em uma aplicação pessoal. O objetivo é reduzir informações espalhadas e apresentar uma visão do progresso a partir dos registros de cada conta. Uma conta nova começa vazia.

## Estado da versão

A base da fase 35 foi preservada e recebeu correções de compilação, inicialização, segurança e integração. Os resultados executados e as pendências ficam em [EXECUTION_ROADMAP.md](EXECUTION_ROADMAP.md).

Esta versão ainda precisa da validação de publicação, Gemini real, entrega Web Push e instalação Android. Build aprovado não equivale a produção aprovada.

## Funcionalidades implementadas

- Dashboard com resumos, prioridades e atividade recente.
- Finanças: receitas/despesas, categorias textuais, histórico e indicadores; armazenamento em centavos.
- Treinos: exercícios, séries, repetições, carga e duração.
- Nutrição: refeições, alimentos, macros, hidratação e metas diárias.
- Hábitos: frequências, histórico de conclusões, sequência e consistência.
- Tarefas e metas: prioridades, prazos, status e progresso.
- Calendário com eventos próprios e itens dos outros módulos.
- Analytics e insights determinísticos.
- Perfil, preferências, onboarding e notificações internas.
- Assistente local com Gemini opcional, histórico e propostas com confirmação.
- Automações para tarefas recorrentes, lembretes e resumos.
- Vínculos entre registros, exportação JSON/CSV e exclusão de conta confirmada por senha.
- PWA e infraestrutura opcional de Web Push.

Projetos pessoais e planejamento semanal dedicado não possuem módulos próprios.

## Arquitetura e stack

Frontend: React 19, TypeScript, Vite 7, Tailwind 4, React Router, Zustand, Framer Motion e Lucide. React Hook Form e Zod constam nas dependências; os formulários também usam estado local e validações nativas.

Backend: Node.js, Express 5, TypeScript, Prisma 7 com adapter PostgreSQL, Zod, bcryptjs, JWT, web-push e SDK Google GenAI. Banco PostgreSQL 17.

```text
src/
  app/          aplicação e providers
  components/   componentes compartilhados e layout
  features/     contratos, serviços HTTP e formulários por módulo
  pages/        telas
  routes/       navegação
  store/        sessão e tema
server/
  prisma/       schema e seis migrations originais
  src/
    config/       ambiente e Prisma
    controllers/  HTTP e regras dos módulos
    middleware/   autenticação, origem e limites
    routes/       endpoints
    services/     assistente, automações, insights e notificações
    validators/   entradas Zod
    __tests__/    testes Vitest
scripts/        verificações, integração, backup e publicação
public/         manifest, ícones e service worker
```

O workspace pnpm contém a aplicação web e `server`. O lockfile deve ser versionado e usado com instalação congelada.

## Requisitos e instalação

Use Node.js 22 LTS (ou versão suportada pelas dependências), pnpm 11.25.0 e Docker para o PostgreSQL local. O campo `packageManager` fixa o pnpm. Se Corepack estiver disponível, execute `corepack enable`.

```sh
pnpm install --frozen-lockfile
```

Copie `.env.example` para `.env` e `server/.env.example` para `server/.env`. Gere um `JWT_SECRET` aleatório com pelo menos 48 caracteres. Não use o placeholder em produção. Não publique esses arquivos.

O frontend usa `VITE_API_URL`. Somente variáveis públicas podem receber o prefixo `VITE_`. Banco, JWT, Gemini e VAPID privada pertencem exclusivamente ao backend.

```sh
pnpm db:up
pnpm --dir server prisma:generate
pnpm --dir server db:deploy
```

`db:deploy` aplica migrations existentes. Não é necessário criar novamente migrations históricas mencionadas nos documentos das fases. Nunca execute reset em dados reais.

Em terminais separados:

```sh
pnpm dev:api
pnpm dev
```

Frontend: http://localhost:5173. API: http://localhost:3333/api. Use o mesmo hostname nos dois endereços para os cookies locais.

O `pnpm setup` instala dependências e gera o cliente; pressupõe que as variáveis locais já foram configuradas. Scripts `.sh` de backup e Compose exigem shell compatível; build, testes, scanner de segurança e integração usam ferramentas multiplataforma.

## Autenticação e segurança

Cadastro/login validam entradas e armazenam senha com bcrypt. O JWT usa HS256, issuer, audience e validade de sete dias em cookie HTTP-only. Em produção: HTTPS, Secure e SameSite Strict.

Cada requisição privada verifica também uma versão de sessão derivada do hash da senha. Trocar a senha invalida tokens anteriores e renova o cookie atual. O logout limpa o cookie; não implementa uma lista de revogação individual de tokens copiados.

As rotas filtram dados pelo usuário autenticado. Há controle de origem nas escritas, CORS restrito, limites de autenticação/API/assistente e cabeçalhos HTTP. O limiter é em memória e exige store compartilhado antes de escalar horizontalmente.

Propostas do assistente são reservadas atomicamente na mesma transação dos efeitos. Endpoint de push aceita apenas provedores conhecidos. Logs de erro omitem corpos, chaves e endpoints privados. O scanner de segredos é uma verificação heurística, não uma garantia de ausência de credenciais.

## Banco e modelagem

`User` possui registros financeiros, treinos, refeições, hábitos, tarefas, metas, eventos, preferências, notificações, subscriptions, mensagens, propostas, automações e vínculos. Treinos possuem exercícios/séries; refeições possuem alimentos; hábitos possuem conclusões.

As seis migrations originais foram preservadas. Relações com a conta usam cascatas. `LifeLink` usa referências polimórficas validadas na aplicação; seus destinos não possuem FKs. Os arquivos de backup usam `pg_dump` e `pg_restore`; retenção, criptografia e restauração precisam de operação real no serviço escolhido.

## Assistente e Gemini

Consultas conhecidas são respondidas localmente. Pedidos explícitos de criação podem gerar propostas pelo Gemini. Consultas não reconhecidas podem usar ferramentas de leitura e classificação de intenção. Os números são calculados pelo backend; resultados das ferramentas não são enviados ao modelo nessa implementação.

`GEMINI_API_KEY` é opcional e fica no servidor. Sem ela, o assistente determinístico continua disponível; geração de propostas por linguagem natural depende do provedor. O texto livre da pergunta é enviado ao Gemini quando esse caminho é necessário, portanto evite informações pessoais desnecessárias.

As chamadas têm timeout e a rota possui rate limit. O projeto não configura cobrança nem garante disponibilidade de free tier. O histórico retorna as 100 mensagens mais recentes. Propostas pendentes ainda não são reconstruídas visualmente após recarregar o chat.

## Automações

O processo Express executa o scheduler. Uma rotina atrasada pode ser recuperada no mesmo dia, respeitando seu fuso e frequência. A marcação e os efeitos são transacionais; uma falha permite nova tentativa. Não há recomposição automática de todos os dias perdidos.

Serviços que suspendem o processo não garantem pontualidade. Para múltiplas instâncias ou horários garantidos será necessário definir um worker/cron durável. Essa alteração não foi feita silenciosamente.

## Mobile e PWA

Os sete modais de cadastro compartilham gerenciamento de foco, Escape, retorno do foco e rolagem limitada à tela. Há tema claro/escuro, safe areas, foco visível e suporte CSS a movimento reduzido.

O service worker armazena o shell e recursos estáticos visitados; não armazena a API e não sincroniza escritas offline. Uma página nunca visitada pode depender de um chunk ainda não armazenado. Atualizações aguardam o ciclo do service worker. Instalação Android e entrega push real ainda exigem validação em dispositivo e HTTPS.

## Qualidade e testes

```sh
pnpm typecheck
pnpm --dir server typecheck
pnpm test
pnpm build
pnpm bundle:check
pnpm build:api
pnpm security:check
pnpm preflight
```

A suíte de integração exige PostgreSQL local descartável com nome terminado em `_audit` ou `_test`. Ela recusa outros destinos e remove somente as contas que cria. Configure `INTEGRATION_DATABASE_URL` no seu shell e execute:

```sh
pnpm test:integration
```

Foram executados 35 testes unitários, 2 testes Node do smoke e 28 verificações de integração na rodada registrada no roadmap. A integração cobre autenticação, CRUDs principais, isolamento entre duas contas, concorrência, automações, exportação e revogação após troca de senha. Não substitui E2E de todas as telas nem testes dos provedores externos.

## Publicação

Veja [DEPLOYMENT.md](DEPLOYMENT.md). O frontend pode usar Vercel; a API mantém Express em serviço separado. `render.yaml` prepara uma alternativa gratuita para demonstração, com suspensão por inatividade. PostgreSQL gerenciado deve ser configurado pelo proprietário.

O `vercel.json` inicial configura SPA e cabeçalhos, mas ainda não possui uma API real. Depois de hospedar a API, defina `API_ORIGIN` com sua origem HTTPS e execute `pnpm deploy:vercel:prepare`. Isso prepara o proxy `/api` e não executa deploy.

Em produção use `VITE_API_URL=/api` e `CLIENT_URL` igual à origem pública do frontend. O proxy preserva o desenho de cookies na mesma origem. Não aponte diretamente o navegador para uma API cross-site esperando que cookies Strict funcionem.

## Limitações e próximos trabalhos

- Validar Gemini, VAPID, instalação Android e fluxos completos no domínio público.
- Unificar cálculos de dia/mês pelo fuso salvo de cada usuário em todos os módulos.
- Fortalecer a unicidade das conclusões diárias de hábitos sob concorrência.
- Paginar históricos extensos e ampliar agregações no banco.
- Resolver vínculos órfãos após excluir registros e recuperar propostas no histórico do chat.
- Ampliar a auditoria de acessibilidade e os E2E para todas as páginas.
- Configurar política de privacidade, retenção e backups operacionais.

## Engenharia assistida por IA e aprendizados

O Ritunexo é um estudo de caso de engenharia de software assistida por IA ao longo de 35 fases. O ChatGPT auxiliou na geração de código, propostas de arquitetura, explicações técnicas e diagnóstico de problemas.

A participação do responsável pelo projeto incluiu idealização, definição de requisitos, direcionamento, configuração do ambiente, execução das orientações, investigação de erros e aprendizado. Isso não representa autoria humana integral do código gerado pela IA.

A trajetória abordou integração frontend/API, autenticação por cookies, modelagem relacional, migrations, variáveis de ambiente, Docker, validação de entradas, testes, PWA e integração de IA. Problemas concretos incluíram arquivos extraídos incompletamente, imports inconsistentes, tipos incompatíveis, geração Prisma ESM e diferenças entre compilar e conseguir iniciar o processo. Esses episódios demonstram por que código gerado precisa de revisão e execução verificável.



### Preparação do beta público

As páginas /privacy, /terms e /help são públicas. Recuperação por código está em /recover: gere e guarde um código no Perfil antes de perder a senha; não há envio de recuperação por e-mail. Consulte BETA_READINESS.md para evidências, procedimento seguro de backup e pendências antes de divulgação ampla.
