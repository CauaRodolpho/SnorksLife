# SnorksLife

Organizador pessoal com tarefas, hábitos, metas, finanças, treinos e alimentação. Produto idealizado e conduzido por Cauã Rodolpho com desenvolvimento assistido por IA.

**Estado:** beta gratuito com código privado. A demonstração pública usa dados fictícios.

[**Aplicação na Vercel**](https://lifetracker-ruddy.vercel.app/) · [Demo sem conta](https://lifetracker-ruddy.vercel.app/demo) · [Portfólio](https://portifolio-caua-rodolpho-hazel.vercel.app/)

![Apresentação de SnorksLife em dispositivos](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-devices.webp)

## O projeto

O SnorksLife reúne compromissos, hábitos e registros pessoais em uma visão diária. Cada conta começa vazia e permite escolher uma área da rotina para acompanhar.

> Beta gratuito e acompanhado. Vercel + Render + Neon. Suspensão por inatividade pode atrasar a primeira resposta. Sem SLA ou garantia de gratuidade permanente. LifeTracker e Ritunexo são nomes anteriores; identificadores e endereço foram preservados por compatibilidade. Disponibilidade jurídica da marca ainda não confirmada.

## Demonstração

1. Escolha **Demo sem conta** no topo da página.
2. Abra a rotina do dia, marque um hábito e confira o progresso.
3. Consulte o calendário e a revisão semanal para comparar os registros.

Para usar o beta com uma conta própria, [faça o cadastro](https://lifetracker-ruddy.vercel.app/register) e confirme o e-mail pelo link recebido.

## Funcionalidades

| Área        | Entrega                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| Rotina      | Painel, tarefas, hábitos, metas, calendário e sugestões editáveis                                       |
| Registros   | Finanças em centavos, treinos, refeições, macros e água personalizada                                   |
| Resumos     | Relatórios, revisão semanal exportável e insights determinísticos                                       |
| Assistente  | Consultas locais; Gemini opcional; propostas de escrita confirmadas                                     |
| Conta       | Firebase para e-mail/Google, GitHub, preferências, exportação, exclusão e recuperação conforme o método |
| Experiência | PWA, temas, guia, ajuda pública e demo com dados fictícios                                              |

Web Push exige configuração e validação física. O cadastro manual usa confirmação por **link do Firebase** antes da sessão. A recuperação Firebase também usa e-mail; recursos legados têm requisitos próprios. Não há sincronização de dados offline.

## Módulos de evolução em homologação

As quatro evoluções estão integradas na main: [Fitness](docs/FITNESS.md), [Library](docs/LIBRARY.md), [Finance](docs/FINANCE-PLANNING.md) e [Productivity](docs/PRODUCTIVITY.md). As migrations são aditivas; use banco separado para homologação. A interface inclui catálogo de exercícios com mídia licenciada, biblioteca com 20 clássicos em EPUB/texto, PDF local, audiolivros com retomada e salvamento automático durante a leitura. Fitness inclui 44 exercícios, fichas estruturadas, rascunhos, cardio, favoritos, exercícios personalizados, calendário e evolução por carga.

## Tecnologias e decisões

```mermaid
flowchart LR
  Browser[Navegador / PWA] --> Web[React / Vercel]
  Web -->|mesma origem /api| API[Express + Zod / Render]
  API --> ORM[Prisma + pg]
  ORM --> DB[(PostgreSQL / Neon)]
  API -. opcional .-> Gemini[Gemini]
```

React 19, TypeScript, Vite 7, Tailwind 4, React Router e Zustand. Node 22, Express 5, Prisma 7, PostgreSQL, Zod, bcrypt e JWT. Workspace pnpm com lockfile. Backend modular em um processo; controllers ainda contêm parte das regras. Não é uma arquitetura de microserviços.

`src/{pages,features,components,routes,store}` contém a interface e contratos. `server/src/{controllers,services,validators,middleware}` contém a API. `server/prisma` contém esquema e migrations. `scripts` contém verificações/operação. [Arquitetura detalhada](docs/ARCHITECTURE.md).

## Executar localmente

Node 22, pnpm 11.25.0 e PostgreSQL. Compose local usa 17; CI usa 18. Ative Corepack se disponível.

```sh
pnpm install --frozen-lockfile
```

Copie `.env.example` para `.env` e `server/.env.example` para `server/.env`. Configure JWT aleatório com pelo menos 48 caracteres. Credenciais do Compose são exclusivamente locais. Somente variáveis públicas recebem `VITE_`; nunca exponha banco, JWT, Gemini ou VAPID privada.

```sh
pnpm db:up
pnpm --dir server prisma:generate
pnpm --dir server db:deploy
```

Em terminais separados: `pnpm dev:api` e `pnpm dev`. Web: http://localhost:5173. API: http://localhost:3333/api. Use o mesmo hostname. Aplique migrations existentes; nunca use reset em dados reais.

## Validação e limites

<details><summary>Verificações locais e requisitos do banco de testes</summary>

```sh
pnpm preflight
```

Executa tipos frontend/API, Vitest, testes Node do smoke, builds, orçamento de chunks e scanner heurístico. Não certifica cobertura integral, segurança ou acessibilidade.

Com `INTEGRATION_DATABASE_URL` configurada exclusivamente para PostgreSQL **local descartável terminado em `_audit`**, aplique migrations nesse banco e execute:

```sh
pnpm test:integration
pnpm test:readiness
pnpm test:load:local
```

As suítes recusam destinos remotos e removem suas próprias contas sintéticas. O ensaio de backup usa `pnpm backup:drill` em contêiner local rotulado. [Operação](docs/OPERATIONS.md) · [Resultados](docs/VALIDATION.md) · [CI](.github/workflows/quality.yml) · [Amostra diária](.github/workflows/availability.yml).

</details>

## Segurança e operação

A [confirmação do cadastro](docs/EMAIL-CONFIRMATION.md) usa um link do Firebase. O código por e-mail descrito abaixo se aplica apenas ao acesso de contas existentes.

[Firebase Authentication](docs/FIREBASE-AUTH.md) foi integrado como alternativa para cadastro com confirmação e Google, mantendo dados no Neon. O ambiente exige projeto Firebase e variáveis na API/frontend, já configurados na publicação acompanhada, mas necessários novamente em outros ambientes. A documentação distingue validação local e homologação real pendente; não é necessário domínio próprio para começar com o remetente padrão do Firebase.

[Login por código de e-mail](docs/EMAIL-CODE-LOGIN.md): implementado para contas existentes, condicionado à configuração de envio na API. A documentação inclui limites, testes e ativação; não presume entrega de e-mail funcional em produção.

O processo inclui pesquisa em referências OWASP, revisão de cenários de abuso e testes assistidos por IA, com resultados executados e limitações documentadas. Consulte o [README de segurança e validação com IA](docs/security/README.md) para metodologia, fontes, casos de teste e reprodução; o [relatório técnico](docs/SECURITY-REVIEW.md) registra o estado desta revisão.

Cookie HTTP-only, Secure/Strict em produção; sessão vinculada à senha; filtros por conta; origem, Zod e rate limits. Código de recuperação é guardado como hash e usado uma vez. Sem senha e sem o código previamente guardado, não há recuperação automática garantida.

Gemini recebe apenas sinais e tópicos públicos de uma lista fixa; mensagens originais e dados pessoais nunca são enviados. A chave fica no servidor. Propostas exigem confirmação. A API pessoal não entra no cache do service worker. [Fluxos e limites](docs/ARCHITECTURE.md).

<details><summary>Configuração do ambiente e limites operacionais</summary>

O proxy `/api` já aponta para o Render. `CLIENT_URL` deve corresponder à origem pública e o frontend usa `/api`. A CLI Prisma prefere conexão direta quando configurada. [Deploy](DEPLOYMENT.md).

Backup automático de produção e central de alertas ainda não estão ativos. Scripts e ensaios sintéticos não garantem recuperação de dados reais. `/privacy`, `/terms` e `/help` explicam o beta; revisão jurídica, responsável, retenção e transferências internacionais permanecem pendentes.

</details>

## Minha contribuição e aprendizados

Idealizei o SnorksLife, defini as prioridades, configurei os serviços e revisei os fluxos de uso. Com apoio de ChatGPT e Codex, trabalhei no planejamento, na implementação, no diagnóstico de falhas e nos testes. O [registro de desenvolvimento](docs/AI_DEVELOPMENT.md) detalha essa colaboração.

## Próximos passos

Validar a jornada de confirmação por e-mail em dispositivos físicos, testar a recuperação de backups e avaliar os limites de operação com múltiplas instâncias.

## Documentação complementar

[Estudo de caso](docs/PORTFOLIO_CASE_STUDY.md) · [Decisões técnicas](docs/DECISIONS.md) · [Evidências](docs/EVIDENCE.md) · [Guia de entrevista](docs/INTERVIEW_GUIDE.md)

## Galeria

### Notebook

![Notebook](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-notebook.webp)

### Celulares

![Celulares](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-cover.webp)

## Autor e contato

**Cauã Rodolpho** · Desenvolvedor Front-End

[GitHub](https://github.com/CauaRodolpho) · [LinkedIn](https://www.linkedin.com/in/cau%C3%A3-rodolpho/) · [E-mail](mailto:cauarodolpho@gmail.com)

Consulte os arquivos de licença e os créditos deste repositório antes de reutilizar código, imagens ou dados. A publicação de uma demonstração não concede direitos sobre materiais de terceiros.


### Identidade visual — Soft Glass

O shell da aplicação e a demonstração usam `src/styles/soft-glass.css`, com tokens centralizados em `src/styles/palette.css`. O dashboard destaca hábitos concluídos, tarefas e eventos do dia, além de atalhos para os módulos. O indicador circular deriva exclusivamente das atividades registradas; contas sem registros começam em zero. A rota `/demo` exibe exemplos fictícios, sem persistência nem acesso aos dados da conta. Os temas claro/escuro e o layout responsivo mantêm as funcionalidades existentes.


### SnorksLife Intelligence 2.0 — Fase 1

Fundação do assistente local-first: cliente Gemini centralizado com sinais genéricos, consultas verificáveis ao PostgreSQL, comandos locais com confirmação e fallback sem IA. Veja [AI_ASSISTANT.md](AI_ASSISTANT.md).


## SnorksLife Intelligence — evolução experimental
Na branch de desenvolvimento do assistente, as fases 1–13 introduzem roteamento local, conversas separadas, consultas financeiras, treino, nutrição, leitura, produtividade, planejamento consultivo, gráficos, briefing e ditado opcional. O Gemini recebe somente sinais genéricos permitidos e opera com limites conservadores, sem enviar dados pessoais ou o texto original. Ações que alteram registros exigem confirmação. Consulte [AI_ASSISTANT.md](AI_ASSISTANT.md) para arquitetura, configuração, migrações e limitações. A publicação depende da fase 14 de validação integrada.

### Intelligence 3.0 (experimental)
Interpretação de frases informais e regras de leitura → tarefa com confirmação, registro de páginas reais, gestão de regras, preferência de planejamento persistente e fallback local (o envio de texto foi desativado na versão 4.0). A execução das regras não usa IA. Veja [AI_ASSISTANT.md](AI_ASSISTANT.md) para limites e migração.

### Intelligence 4.0
Separação de conversa, consulta e ação antes de qualquer ferramenta. Saudações e perguntas públicas reconhecidas podem receber respostas naturais do Gemini; consultas pessoais continuam locais, com confirmação de escrita e regras de leitura preservadas. Veja [AI_ASSISTANT.md](AI_ASSISTANT.md) para limites.

### Regras de atividade 5.0
Combine séries concluídas de flexões e agachamentos, leitura e estudo com uma tarefa ou uma meta de economia. Acompanhe em **Automações** e confirme os valores já guardados. [Funcionamento e limites](AI_ASSISTANT.md).
