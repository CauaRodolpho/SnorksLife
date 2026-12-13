# SnorksLife

Organizador pessoal com tarefas, hábitos, metas, finanças, treinos e alimentação. Produto idealizado e conduzido por Cauã Rodolpho com desenvolvimento assistido por IA.

**Estado:** beta gratuito; demonstração com dados fictícios.

[**Demonstração**](https://lifetracker-ruddy.vercel.app/) · [Portfólio](https://portifolio-caua-rodolpho-hazel.vercel.app/)

![Apresentação de SnorksLife em dispositivos](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-devices.webp)

## O projeto

Reduzir registros espalhados, permitindo começar por uma área da rotina. Contas reais começam sem registros; sugestões são editáveis. A utilidade e a retenção ainda precisam de validação com pessoas reais.

> Beta gratuito e acompanhado. Vercel + Render + Neon. Suspensão por inatividade pode atrasar a primeira resposta. Sem SLA ou garantia de gratuidade permanente. LifeTracker e Ritunexo são nomes anteriores; identificadores e endereço foram preservados por compatibilidade. Disponibilidade jurídica da marca ainda não confirmada.

## Demonstração

1. Explore a demo, sem conta compartilhada ou dados pessoais.
2. Leia [como a IA participou](docs/AI_DEVELOPMENT.md) e [as decisões](docs/DECISIONS.md).
3. Confira [a matriz de evidências](docs/EVIDENCE.md) e [os resultados desta rodada](docs/VALIDATION.md).
4. Reproduza os testes. O código pode exigir acesso ao repositório privado; a demo não altera essa permissão.

## Funcionalidades

| Área | Entrega |
|---|---|
| Rotina | Painel, tarefas, hábitos, metas, calendário e sugestões editáveis |
| Registros | Finanças em centavos, treinos, refeições, macros e água personalizada |
| Resumos | Relatórios, revisão semanal exportável e insights determinísticos |
| Assistente | Consultas locais; Gemini opcional; propostas de escrita confirmadas |
| Conta | Autenticação, preferências, exportação, exclusão e recuperação por código |
| Experiência | PWA, temas, guia, ajuda pública e demo com dados fictícios |

Web Push exige configuração e validação física. A [confirmação de e-mail](docs/EMAIL-VERIFICATION.md) está implementada e depende de ativação do remetente/serviço; recuperação de senha continua por código, sem envio por e-mail. Não há sincronização de dados offline.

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

## Segurança e operação

[Firebase Authentication](docs/FIREBASE-AUTH.md) foi integrado como alternativa para cadastro com confirmação e Google, mantendo dados no Neon. Depende da ativação do projeto Firebase e das variáveis na API/frontend. A documentação distingue validação local e homologação real pendente; não é necessário domínio próprio para começar com o remetente padrão do Firebase.

[Login por código de e-mail](docs/EMAIL-CODE-LOGIN.md): implementado para contas existentes, condicionado à configuração de envio na API. A documentação inclui limites, testes e ativação; não presume entrega de e-mail funcional em produção.

O processo inclui pesquisa em referências OWASP, revisão de cenários de abuso e testes assistidos por IA, com resultados executados e limitações documentadas. Consulte o [README de segurança e validação com IA](docs/security/README.md) para metodologia, fontes, casos de teste e reprodução; o [relatório técnico](docs/SECURITY-REVIEW.md) registra o estado desta revisão.

Cookie HTTP-only, Secure/Strict em produção; sessão vinculada à senha; filtros por conta; origem, Zod e rate limits. Código de recuperação é guardado como hash e usado uma vez. Sem senha e sem o código previamente guardado, não há recuperação automática garantida.

Gemini, quando usado, pode receber o texto livre da pergunta; a chave fica no servidor. Propostas exigem confirmação. A API pessoal não entra no cache do service worker. [Fluxos e limites](docs/ARCHITECTURE.md).

O proxy `/api` já aponta para o Render. `CLIENT_URL` deve corresponder à origem pública e o frontend usa `/api`. A CLI Prisma prefere conexão direta quando configurada. [Deploy](DEPLOYMENT.md).

Backup automático de produção e central de alertas ainda não estão ativos. Scripts e ensaios sintéticos não garantem recuperação de dados reais. `/privacy`, `/terms` e `/help` explicam o beta; revisão jurídica, responsável, retenção e transferências internacionais permanecem pendentes.

## Minha contribuição e aprendizados

Reduzir registros espalhados entre ferramentas, permitindo começar por uma área da rotina. O beta ainda precisa de validação de utilidade e retenção com pessoas reais.

Cauã Rodolpho idealizou o produto, definiu requisitos e prioridades, deu feedback de usabilidade, configurou plataformas e conduziu a evolução com IA. ChatGPT/Codex apoiou planejamento, geração/edição de código, diagnóstico, documentação e execução de verificações. Não se apresenta o código como integralmente escrito à mão nem o projeto como prova automática de senioridade.

O [registro da colaboração](docs/AI_DEVELOPMENT.md) é uma síntese retrospectiva, sem prompts originais integrais ou produtividade percentual inventada.

## Próximos passos e limitações

- Limiter em memória e scheduler no processo: coordenação necessária antes de múltiplas instâncias.
- Paginação, agregações, fuso por usuário, concorrência de hábitos e vínculos órfãos precisam evoluir.
- Dispositivos físicos, leitor de tela, Gemini e push reais exigem validação específica.
- Backup de produção, alertas, revisão jurídica e beta humano precedem divulgação ampla.

O ensaio local de carga não estima usuários suportados em produção. [Operação e crescimento](docs/OPERATIONS.md) · [Prontidão do beta](BETA_READINESS.md).

## Documentação complementar

[Estudo de caso](docs/PORTFOLIO_CASE_STUDY.md) · [Guia de entrevista](docs/INTERVIEW_GUIDE.md) · [Uso de IA](docs/AI_DEVELOPMENT.md) · [Decisões](docs/DECISIONS.md).

Contato: [cauarodolpho@gmail.com](mailto:cauarodolpho@gmail.com). Documentos de fases na raiz preservam histórico e contagens antigas; para o estado atual use este README e `docs/VALIDATION.md`.

## Capturas complementares

### Notebook

![Notebook](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-notebook.webp)

### Celulares

![Celulares](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-cover.webp)

## Autor e uso

**Cauã Rodolpho** · Desenvolvedor Front-End

[GitHub](https://github.com/CauaRodolpho) · [LinkedIn](https://www.linkedin.com/in/cau%C3%A3-rodolpho/) · [Portfólio](https://portifolio-caua-rodolpho-hazel.vercel.app/) · [E-mail](mailto:cauarodolpho@gmail.com)

Consulte os arquivos de licença e os créditos deste repositório antes de reutilizar código, imagens ou dados. A publicação de uma demonstração não concede direitos sobre materiais de terceiros.
