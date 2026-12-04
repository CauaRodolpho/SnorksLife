# Como a IA participou do desenvolvimento

## Responsabilidades e limites da evidência

Cauã Rodolpho idealizou o produto, escolheu prioridades, descreveu necessidades, forneceu feedback e configurou acessos às plataformas. ChatGPT/Codex apoiou planejamento, geração e edição de código, diagnóstico, documentação e execução de verificações por ferramentas. Não há atribuição de autoria humana manual a todo o código nem comprovação de que o responsável já domina individualmente todos os conceitos.

As descrições abaixo são **sínteses retrospectivas**, não transcrições literais de prompts. Não temos um corpus de prompts versionado desde o início, nem dados para afirmar economia de horas ou aumento percentual de produtividade. O histórico do chat é a fonte de contexto; arquivos e commits são evidências reproduzíveis da implementação.

| Aspecto | Direcionamento humano | Apoio da IA | Como conferir / limite |
|---|---|---|---|
| Produto | Reunir áreas da rotina e publicar para pessoas reais. | Organização do escopo e roteiro incremental. | README e telas; utilidade de mercado ainda não medida. |
| UX | Relatou dificuldade de entender o primeiro uso e pediu exemplos editáveis. | Guia, sugestões, ajuda contextual e rotina diária. | `src/features/getting-started`, `GuidePage`; teste humano ainda pendente. |
| Frontend | Pediu acesso mobile, instalação e ajustes de ações. | React/TS, componentes, responsividade e PWA. | `src/pages`, `src/features/pwa`, `public/sw.js`; celular físico não certificado. |
| Backend | Necessidade de persistência e isolamento por conta. | Rotas, validação, Prisma e serviços. | `server/src`, integrações com duas contas. |
| Segurança | Publicação e acesso por várias pessoas. | Cookies, verificação de origem, limites, recuperação e testes. | Middleware e suítes; não é pentest independente. |
| Assistente do produto | Pediu apresentação do app com IA. | Respostas locais, roteamento e propostas confirmadas. | `app-guide.ts`, controller e serviços de assistente; Gemini real não certificado nesta rodada. |
| Testes | Solicitou validar e executar as etapas. | Criação/execução de suítes, investigação de falhas e repetição após correção. | Comandos no README, logs agregados e CI. Testes gerados também precisam de avaliação crítica. |
| Deploy | Configurou contas e autorizou publicação gratuita. | Diagnóstico do erro Prisma, ajustes e verificações HTTPS. | Configuração Prisma, script de deploy e histórico GitHub. |
| Documentação | Separou objetivo de produto e objetivo de portfólio. | Organização de arquitetura, evidências e estudo de caso. | Esta pasta e `/case-study`; afirmações limitadas a evidências. |
| Evolução da marca | Rejeitou Ritunexo e escolheu SnorksLife. | Atualização de marca preservando compatibilidade. | Commit `1e9f05c91bf78d6c6d194db0abaa14a094f1983b`; INPI pendente. |

## Três episódios para aprofundar

### 1. Prisma: compilar não significava iniciar

O deploy falhou com a exigência de `datasource.url` no Prisma config. A evolução separou conexão de runtime e CLI e corrigiu o executável usado pelo wrapper. Evidências: `server/prisma.config.ts`, `server/scripts/deploy-migrations.mjs`, commits `136d428952aa08fc8fe0d9ea2dff70bd0ef9673a` e `3e8a7ca987cab7151986a7058c85e102f644c015`. Readiness e smoke demonstraram API/banco acessíveis depois da correção. Não apresentar uma causa única para todos os erros que ocorreram durante a publicação.

### 2. A conta vazia não explicava o benefício

O responsável pediu uma apresentação mais explícita e sugestões que continuassem editáveis. A IA implementou onboarding, guia e modelos de hábitos/tarefas/metas; perguntas de ajuda foram diferenciadas de pedidos de ação. Evidências: `getting-started.test.ts`, `app-guide.ts`, `suggestions.ts`. A aceitação por usuários continua a ser medida; a implementação não prova que o onboarding resolveu toda dificuldade.

### 3. Recuperação e exposição de segredos

Foi implementado código aleatório guardado como hash, consumido atomicamente e invalidado após troca de senha. Testes verificam uso único, concorrência e ausência do código/hash na exportação. Evidências: `account-recovery.test.ts`, `readiness-integration.mjs`, migration de recuperação. Ainda não há envio/verificação de e-mail.

## Como apresentar o processo em entrevista

Escolher um fluxo, abrir o código, explicar a sugestão da IA e demonstrar a validação. Distinguir leitura, escrita e confirmação; explicar um teste que realmente poderia falhar; reconhecer uma limitação e propor um experimento. Se não souber explicar uma parte, tratá-la como item de estudo, sem atribuir a si uma revisão que não ocorreu.

Não publicar conversas completas com credenciais, contas, dados de terceiros ou capturas do painel real. Para novos trabalhos, registrar requisito, alternativas, decisão, arquivos alterados e validação no template abaixo.

## Template para novas evidências

```text
Data / problema:
Pedido humano (resumo, sem dados privados):
Proposta da IA:
Alternativas e decisão tomada:
O que foi alterado ou rejeitado:
Arquivos / commit:
Validação executada e resultado:
Limitação restante:
```
