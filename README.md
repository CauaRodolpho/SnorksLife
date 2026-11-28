# LifeTracker

**Software Full Stack de gerenciamento pessoal | Estudo de caso de desenvolvimento assistido por IA**

![Status](https://img.shields.io/badge/status-em%20validação-orange)
![React](https://img.shields.io/badge/React-TypeScript-3178C6)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933)
![Database](https://img.shields.io/badge/Database-PostgreSQL-4169E1)

> Este projeto foi desenvolvido em uma jornada de 35 fases com o ChatGPT. A maior parte da geração de código e das propostas de arquitetura foi realizada pela inteligência artificial. Minha contribuição foi definir objetivos e requisitos, direcionar o desenvolvimento, executar orientações, configurar o ambiente e investigar problemas com suporte da IA. Não apresento este projeto como código escrito integralmente por mim.

## 1. Visão do produto

O LifeTracker foi concebido para centralizar informações da vida pessoal em uma única aplicação web: finanças, exercícios, alimentação, hábitos, tarefas, metas e planejamento. A ideia é reduzir a fragmentação entre ferramentas e permitir acompanhar a evolução pessoal com dados reais, sem registros fictícios preenchendo a experiência inicial.

A proposta é oferecer uma interface responsiva e modular, com persistência em banco de dados, autenticação e um assistente inteligente capaz de apoiar a organização cotidiana.

**Estado atual:** versão 1.0 preparada durante a jornada de desenvolvimento, ainda em validação local. A publicação na web, a auditoria integral do código e a confirmação de todas as funcionalidades permanecem pendentes. Este README registra o desenvolvimento acompanhado nas conversas; não constitui uma auditoria do código nem comprova que todos os recursos estejam funcionando.

## 2. Responsabilidades e transparência

| Participante | Responsabilidade |
|---|---|
| Cauã Rodolpho | Definição do produto, requisitos, escolhas e prioridades, execução de comandos, configuração local, comunicação dos erros e aprendizado |
| ChatGPT | Propostas de arquitetura, geração e revisão de código, organização das fases, explicações técnicas e sugestões de correção |
| Google Gemini | Integração de IA planejada para o assistente dentro do próprio LifeTracker; diferente do ChatGPT utilizado durante o desenvolvimento |

O objetivo acadêmico e profissional é demonstrar como conduzo um projeto utilizando IA, como investigo problemas e como desenvolvo entendimento técnico progressivamente. Não reivindico domínio independente de todas as tecnologias empregadas.

## 3. Módulos desenvolvidos ao longo das fases

| Módulo | Responsabilidade prevista |
|---|---|
| Dashboard | Consolidar informações e indicadores pessoais |
| Finanças | Organizar registros financeiros e acompanhar valores |
| Treinos | Registrar atividades físicas |
| Nutrição | Acompanhar informações alimentares |
| Hábitos | Registrar rotinas e consistência |
| Tarefas | Organizar atividades pendentes |
| Metas | Acompanhar objetivos e progresso |
| Calendário | Organizar compromissos e planejamento temporal |
| Analytics | Consolidar métricas e análises dos módulos |
| Perfil e configurações | Preferências e gerenciamento da conta |
| Notificações | Alertas e comunicação de eventos |
| Busca | Localização de informações e command palette |
| Onboarding | Orientação inicial de novos usuários |
| Assistente | Interpretação de solicitações e suporte à organização |
| Automações e insights | Ações recorrentes, recomendações e identificação de prioridades |
| Integrações internas | Relacionar informações entre módulos |

Os módulos acima descrevem o escopo das entregas geradas pela IA; cada um necessita de teste funcional antes de ser declarado pronto para produção.

## 4. Stack tecnológica e decisões

| Camada | Tecnologias | Finalidade |
|---|---|---|
| Interface | React, TypeScript, Vite, Tailwind CSS | Componentes, tipagem, desenvolvimento e interface responsiva |
| Navegação e estado | React Router, Zustand | Rotas e compartilhamento de estado |
| Formulários | React Hook Form, Zod | Entrada e validação de dados |
| Interface visual | Lucide, Framer Motion | Ícones e animações |
| API | Node.js, Express, TypeScript | Regras de negócio e comunicação HTTP |
| Persistência | PostgreSQL, Prisma, adapter-pg | Modelagem, acesso a dados e migrations |
| Autenticação | JWT, cookies HTTP-only, bcryptjs | Sessões e proteção de credenciais |
| Infraestrutura | Docker, Docker Compose, pnpm | Banco local, serviços e dependências |
| Inteligência artificial | Google Gemini, @google/genai | Assistente com integração opcional |
| Qualidade | Vitest, TypeScript, ferramentas de build | Testes e verificações |
| Web móvel | PWA, Web Push | Experiência instalável e notificações previstas |

A escolha do PostgreSQL substituiu o SQLite inicial, buscando aproximar o ambiente de desenvolvimento de uma arquitetura de aplicação web com banco independente. O Gemini foi escolhido para explorar uma alternativa com possibilidade de uso gratuito, sujeita às condições e limites do provedor.

## 5. Arquitetura

A arquitetura proposta separa apresentação, comunicação HTTP, regras de negócio e persistência.

```mermaid
flowchart TD
    U[Usuário] --> F[React + TypeScript]
    F --> H[Serviços HTTP]
    H --> A[API Express]
    A --> V[Autenticação e validação]
    V --> M[Regras dos módulos]
    M --> P[Prisma]
    P --> D[(PostgreSQL)]
    M --> S[Assistente e automações]
    S --> L[Processamento local]
    S -. Integração opcional .-> G[Google Gemini]
```

### Front-end

A interface foi estruturada em funcionalidades, com componentes reutilizáveis, rotas e serviços de acesso à API. O TypeScript fornece contratos para os dados recebidos e enviados; Zustand foi escolhido para estado compartilhado e Zod para validação.

Um exemplo identificado durante a configuração local é o serviço de analytics:

```ts
import { http } from '@/services/http'
import type { AnalyticsOverview } from './analytics.types'

export function getAnalyticsOverview() {
  return http.get<AnalyticsOverview>('/analytics')
}
```

Esse código exemplifica a separação entre a camada de serviço HTTP e a interface visual. A existência do método e a compatibilidade do cliente HTTP precisam ser confirmadas no código completo.

### Back-end

A API Express foi planejada para receber solicitações, validar dados, verificar autenticação e executar regras de negócio. O Prisma intermedeia a comunicação com PostgreSQL. A arquitetura busca impedir que o front-end dependa diretamente do banco.

### Estrutura de referência

Caminhos conhecidos durante o desenvolvimento (estrutura parcial, não inventário do repositório):

```text
lifetracker/
├── src/
│   ├── features/
│   │   └── analytics/
│   └── services/
│       └── http.ts
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   └── server.ts
│   ├── prisma.config.ts
│   └── package.json
├── scripts/
├── compose.dev.yml
├── pnpm-workspace.yaml
└── package.json
```

## 6. Banco de dados

A fase 17 introduziu PostgreSQL com Docker Compose e Prisma. O contêiner local usa a imagem PostgreSQL 17 Alpine. O banco utiliza migrations para registrar mudanças de estrutura ao longo do desenvolvimento.

Durante a configuração local, o comando `pnpm --filter lifetracker-server db:deploy` retornou **All migrations have been successfully applied**, confirmando a execução de seis migrations naquele ambiente:

| Migration | Contexto |
|---|---|
| 20260818170000_init_postgresql | Estrutura inicial PostgreSQL |
| 20260818190000_push_subscriptions | Inscrições de notificações push |
| 20260818210000_assistant_messages | Mensagens do assistente |
| 20260818240000_assistant_action_proposals | Propostas de ações |
| 20260818260000_automations | Automações |
| 20260818310000_life_links | Relações entre módulos |

O Prisma Studio foi utilizado para visualizar o banco. A aplicação bem-sucedida das migrations não comprova, por si só, que todas as operações da API funcionem.

## 7. Inteligência artificial e automações

O assistente foi concebido com processamento local determinístico como primeira alternativa e Gemini como integração opcional para solicitações que demandem interpretação adicional. Isso busca reduzir dependência de serviços externos e permitir funcionamento básico sem chave de IA.

O fluxo proposto distingue interpretação de execução: ações que alteram dados devem passar por propostas e confirmação quando aplicável. A evolução incluiu ações compostas, automações, tentativas de recuperação, insights proativos, pontuação de atenção e recomendações. O comportamento efetivo, os limites das ações e a proteção contra solicitações indevidas precisam de validação.

## 8. Jornada de desenvolvimento

O trabalho foi dividido em 35 fases. A síntese abaixo agrupa etapas iniciais cujo detalhamento individual não está confirmado e identifica marcos posteriores registrados nas conversas.

| Fase | Marco |
|---|---|
| 1–16 | Fundação do produto, interface, módulos e integração Full Stack |
| 17 | Migração de SQLite para PostgreSQL |
| 18–22 | Evolução da experiência, integrações e assistente |
| 22.1 | Substituição da integração OpenAI pela alternativa Gemini |
| 23 | Seleção de ferramentas do assistente |
| 24 | Propostas de ações com confirmação |
| 25 | Ações compostas |
| 26 | Automações |
| 27 | Recuperação e novas tentativas |
| 28 | Insights proativos |
| 29 | Pontuação de atenção |
| 30 | Recomendações |
| 31 | Relações entre módulos |
| 32 | Experiência móvel e PWA |
| 33 | Reforço de segurança |
| 34 | Testes, desempenho e acessibilidade |
| 35 | Preparação da versão 1.0 e publicação |

## 9. Problemas reais enfrentados e aprendizado

| Problema observado | Investigação e intervenção | Resultado conhecido |
|---|---|---|
| Docker não iniciava corretamente | Ativação de virtualização SVM, instalação/configuração do WSL 2 | Engine do Docker iniciado |
| pnpm não instalava o pacote do servidor | Inclusão de server no workspace e instalação das dependências | Dois projetos reconhecidos pelo pnpm |
| Prisma reclamava da variável DATABASE_URL | Orientação para configuração do ambiente do servidor | Conexão posteriormente confirmada pelas migrations |
| PostgreSQL precisava de serviço ativo | Inicialização com pnpm db:up e verificação com docker ps | Contêiner saudável na porta 5432 |
| Prisma Studio apresentava spawn EPERM | Investigação da falha de abertura do processo no Windows | Usuário confirmou acesso ao Studio |
| Banco sem estrutura inicial | Execução de prisma migrate deploy | Seis migrations aplicadas com sucesso |
| Vite apresentou importação inexistente de api | Comparação com o serviço de analytics que usa http.get | Correção definitiva e nova compilação ainda não confirmadas |

Esses episódios mostram que gerar código não é suficiente: um sistema depende de ambiente, configuração, contratos entre módulos, diagnóstico de erros e validação contínua.

## 10. Segurança, privacidade e qualidade

As fases finais geraram propostas e código para JWT em cookies HTTP-only, proteção de origem, rate limiting, CSP, configuração SameSite em produção e validação de entradas. Também foram previstos exportação e exclusão de conta.

A fase de qualidade incluiu carregamento sob demanda de rotas, divisão de bundles, testes unitários, acessibilidade e redução de movimento. A preparação de produção incluiu scripts de validação de ambiente e smoke tests.

Nenhum desses itens equivale a certificação de segurança, auditoria independente ou confirmação de que os testes passaram no ambiente atual. Antes de disponibilizar dados pessoais reais, é necessário verificar autorização por usuário, isolamento de dados, segredos, HTTPS, backups e comportamento das automações.

## 11. Execução local

> As instruções seguintes registram o ambiente usado durante o desenvolvimento. Só serão reproduzíveis após o envio dos arquivos do projeto ao GitHub. Não há demo pública confirmada.

Pré-requisitos: Node.js (22 utilizado), pnpm, Docker Desktop com WSL 2 no Windows.

```cmd
git clone https://github.com/CauaRodolpho/Lifetracker.git
cd Lifetracker
pnpm install
copy server\.env.example server\.env
pnpm db:up
pnpm --filter lifetracker-server prisma:generate
pnpm --filter lifetracker-server db:deploy
```

Configure as variáveis do servidor conforme o arquivo de exemplo, incluindo a conexão local do PostgreSQL e um segredo JWT forte. Não publique arquivos .env, chaves Gemini ou segredos de produção.

Em um terminal:

```cmd
pnpm dev:api
```

Em outro terminal:

```cmd
pnpm dev
```

O Vite anunciou `http://localhost:5173/` durante o teste local, mas a compilação completa ainda precisa de confirmação.

Para visualizar o banco:

```cmd
pnpm --filter lifetracker-server db:studio
```

## 12. Preparação para produção

Entre as entregas registradas na fase 35 estão DEPLOY_V1.md, RELEASE_CHECKLIST_V1.md, scripts/validate-prod-env.mjs, scripts/smoke-test.mjs e scripts/deploy-compose.sh. Sua presença deve ser conferida quando o código for publicado.

- [x] PostgreSQL iniciado localmente e verificado como saudável
- [x] Seis migrations aplicadas no ambiente local
- [x] Prisma Studio acessado
- [ ] Enviar código-fonte ao repositório
- [ ] Validar compilação do front-end e inicialização da API
- [ ] Executar testes e revisar segurança
- [ ] Validar todos os módulos com dados de teste
- [ ] Configurar hospedagem, HTTPS, banco e variáveis de produção
- [ ] Publicar demonstração e integrar ao portfólio

## 13. O que aprendi

Durante essa jornada, tive contato prático com arquitetura Full Stack, organização de dependências, configuração de Docker e WSL, conexão com PostgreSQL, migrations, visualização do banco e interpretação de erros de compilação.

Também pude explorar, com orientação da IA, conceitos de autenticação, validação, arquitetura modular, separação de responsabilidades, automações e preparação para produção. Esses temas representam áreas de estudo e não uma declaração de domínio profissional independente.

A principal lição foi entender que a inteligência artificial pode acelerar a implementação e explicar problemas, mas suas respostas precisam ser verificadas. Meu próximo objetivo é compreender cada módulo com mais profundidade, conseguir modificá-lo e reproduzir soluções sem depender exclusivamente de instruções geradas.

## 14. Portfólio e créditos

**Cauã Rodolpho — idealização, direcionamento e jornada de aprendizado.**  
**ChatGPT — geração de código, propostas técnicas e orientação assistida por IA.**

- [GitHub](https://github.com/CauaRodolpho)
- [Portfólio](https://portifolio-caua-rodolpho-hazel.vercel.app/)

Este repositório é um estudo de caso de engenharia de software assistida por IA. A licença e as condições de distribuição do código deverão ser definidas antes de classificá-lo como open source.
