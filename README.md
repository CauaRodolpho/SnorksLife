# SnorksLife

Organizador pessoal com tarefas, hábitos, metas, finanças, treinos e alimentação. Produto idealizado e conduzido por Cauã Rodolpho com desenvolvimento assistido por IA.

**Estado:** beta gratuito; demonstração com dados fictícios.

[**Aplicação na Vercel**](https://lifetracker-ruddy.vercel.app/) · [Roadmap](ROADMAP.md) · [Padrão do README](docs/README_GUIDE.md) · [Demo sem conta](https://lifetracker-ruddy.vercel.app/demo) · [Portfólio](https://portifolio-caua-rodolpho-hazel.vercel.app/)

![Apresentação de SnorksLife em dispositivos](https://raw.githubusercontent.com/CauaRodolpho/Portifolio-Caua-Rodolpho/main/public/projects/4k/snorkslife-devices.webp)

## O projeto

Reduzir registros espalhados, permitindo começar por uma área da rotina. Contas reais começam sem registros; sugestões são editáveis. A utilidade e a retenção ainda precisam de validação com pessoas reais.

> Beta gratuito e acompanhado. Vercel + Render + Neon. Suspensão por inatividade pode atrasar a primeira resposta. Sem SLA ou garantia de gratuidade permanente. LifeTracker e Ritunexo são nomes anteriores; identificadores e endereço foram preservados por compatibilidade. Disponibilidade jurídica da marca ainda não confirmada.

## Demonstração

1. Explore a [demo sem conta](https://lifetracker-ruddy.vercel.app/demo), com dados fictícios. Para o beta real, use [criar conta](https://lifetracker-ruddy.vercel.app/register) e confirme o e-mail.
2. Leia [como a IA participou](docs/AI_DEVELOPMENT.md) e [as decisões](docs/DECISIONS.md).
3. Confira [a matriz de evidências](docs/EVIDENCE.md) e [os resultados desta rodada](docs/VALIDATION.md).
4. Reproduza os testes. O código pode exigir acesso ao repositório privado; a demo não altera essa permissão.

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

O cadastro por código de **seis dígitos não foi ativado nem ficou preparado**: essa mudança foi cancelada pelo usuário. O envio continua por link do Firebase. A tentativa de personalizar o modelo foi bloqueada pelo console; consulte [o estado real da confirmação e do modelo](docs/EMAIL-CONFIRMATION.md).

[Firebase Authentication](docs/FIREBASE-AUTH.md) foi integrado como alternativa para cadastro com confirmação e Google, mantendo dados no Neon. O ambiente exige projeto Firebase e variáveis na API/frontend, já configurados na publicação acompanhada, mas necessários novamente em outros ambientes. A documentação distingue validação local e homologação real pendente; não é necessário domínio próprio para começar com o remetente padrão do Firebase.

[Login por código de e-mail](docs/EMAIL-CODE-LOGIN.md): implementado para contas existentes, condicionado à configuração de envio na API. A documentação inclui limites, testes e ativação; não presume entrega de e-mail funcional em produção.

O processo inclui pesquisa em referências OWASP, revisão de cenários de abuso e testes assistidos por IA, com resultados executados e limitações documentadas. Consulte o [README de segurança e validação com IA](docs/security/README.md) para metodologia, fontes, casos de teste e reprodução; o [relatório técnico](docs/SECURITY-REVIEW.md) registra o estado desta revisão.

Cookie HTTP-only, Secure/Strict em produção; sessão vinculada à senha; filtros por conta; origem, Zod e rate limits. Código de recuperação é guardado como hash e usado uma vez. Sem senha e sem o código previamente guardado, não há recuperação automática garantida.

Gemini, quando usado, pode receber o texto livre da pergunta; a chave fica no servidor. Propostas exigem confirmação. A API pessoal não entra no cache do service worker. [Fluxos e limites](docs/ARCHITECTURE.md).

O proxy `/api` já aponta para o Render. `CLIENT_URL` deve corresponder à origem pública e o frontend usa `/api`. A CLI Prisma prefere conexão direta quando configurada. [Deploy](DEPLOYMENT.md).

Backup automático de produção e central de alertas ainda não estão ativos. Scripts e ensaios sintéticos não garantem recuperação de dados reais. `/privacy`, `/terms` e `/help` explicam o beta; revisão jurídica, responsável, retenção e transferências internacionais permanecem pendentes.

## Revisão e evolução

A revisão exploratória de 14/12/2026 verificou somente os fluxos descritos no [relatório](https://github.com/CauaRodolpho/Portifolio-Caua-Rodolpho/blob/main/docs/REVIEW-2026-12-14.md). O plano está em [ROADMAP.md](ROADMAP.md). Esta atualização documental não corrige as funcionalidades nem repete uma homologação completa. Mobile físico e integrações reais exigem evidência específica.

## Minha contribuição e aprendizados

Reduzir registros espalhados entre ferramentas, permitindo começar por uma área da rotina. O beta ainda precisa de validação de utilidade e retenção com pessoas reais.

Cauã Rodolpho idealizou o produto, definiu requisitos e prioridades, deu feedback de usabilidade, configurou plataformas e conduziu a evolução com IA. ChatGPT/Codex apoiou planejamento, geração/edição de código, diagnóstico, documentação e execução de verificações. Não se apresenta o código como integralmente escrito à mão nem o projeto como prova automática de senioridade.

O [registro da colaboração](docs/AI_DEVELOPMENT.md) é uma síntese retrospectiva, sem prompts originais integrais ou produtividade percentual inventada.

## Próximos passos e limitações

Consolidar confirmação por link e testar a jornada real antes de aumentar o escopo do produto.

A implementação está organizada em [ROADMAP.md](ROADMAP.md), com prioridades, dependências e critérios de aceite. Os itens permanecem pendentes até implementação e validação.

Continuam pendentes validações físicas, operação do beta, backup/alertas e limites de múltiplas instâncias. O ensaio local não estima capacidade de produção.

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
