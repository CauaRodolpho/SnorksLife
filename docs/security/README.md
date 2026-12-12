# Segurança e validação assistidas por IA

O SnorksLife é conduzido por Cauã Rodolpho, com apoio de IA no desenvolvimento e na revisão. Segurança é tratada como um processo verificável: identificar um risco, formular um teste, observar o resultado e registrar o que ainda falta.

**Última execução local documentada: 12/12/2026 — 90 testes aprovados**, incluindo casos funcionais e operacionais. Esse número não representa 90 ataques nem cobertura integral. [Evidências e limitações](../SECURITY-REVIEW.md).

## Como trabalhamos

1. **Definir o escopo.** Proteger contas, sessões e registros pessoais. Testes locais usam dados sintéticos e banco simulado; integração exige PostgreSQL local descartável. Nenhum teste ofensivo desta rodada foi executado na produção.
2. **Pesquisar a ameaça.** Consultar padrões e documentação primária, relacionando cada orientação ao código existente.
3. **Investigar o comportamento.** Examinar rotas, validações, consultas, cookies, recuperação e limites. Uma hipótese de vulnerabilidade só vira achado confirmado quando há evidência suficiente; hipóteses ficam identificadas como pendências.
4. **Implementar uma defesa delimitada.** Explicar o risco reduzido, a compatibilidade e as limitações da mudança. Preservar contas e dados.
5. **Testar recusas e caminhos válidos.** Além de provar que o acesso correto funciona, verificar que entradas inválidas, sessão falsificada e referências a registros de outra conta são recusadas.
6. **Executar e inspecionar.** Rodar testes, tipos, build e verificações de segredos/dependências. Ler os resultados; um arquivo de teste escrito ou sugerido pela IA não é um teste aprovado.
7. **Registrar e publicar para revisão.** Versionar código e evidências. Aprovação local, resultado do CI e publicação em produção são etapas distintas.

## Onde buscamos orientação

| Fonte | Uso no processo |
| --- | --- |
| [OWASP ASVS](https://github.com/OWASP/ASVS) | Organizar requisitos de autenticação, sessão e autorização |
| [OWASP Cheat Sheet Series](https://github.com/OWASP/CheatSheetSeries) | Consultar medidas concretas de prevenção |
| [OWASP: prevenção de IDOR](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) | Conferir autorização por objeto e por usuário |
| [Google OAuth](https://developers.google.com/identity/protocols/oauth2/web-server) | Consultar fluxo oficial de login |
| [GitHub OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) | Consultar autorização e troca de código |
| [Discussão no Reddit](https://www.reddit.com/r/node/comments/1as7en8) | Contexto de comunidade localizado por busca; conteúdo completo indisponível, sem uso como prova técnica |

Não instalamos ferramentas de ataque de repositórios desconhecidos para executar esta revisão.

## Como a IA ajudou

A IA apoiou a leitura do repositório, pesquisa de referências, identificação de cenários de abuso, implementação de correções, escrita de testes e execução dos comandos locais. Também ajudou a organizar a documentação e a separar resultados observados de verificações pendentes.

O uso controlado da IA é demonstrado por evidências e limites explícitos:

| Prática | Aplicação neste trabalho |
| --- | --- |
| Contexto antes da alteração | Revisão dos mecanismos de autenticação e do isolamento existente |
| Escopo autorizado | Mudanças em branch específica, sem apagar contas ou registros |
| Verificação independente da sugestão | Testes executados contra código e HTTP local, em vez de aceitar apenas a explicação gerada |
| Rastreabilidade | Código, testes, comandos e limitações mantidos no repositório |
| Proteção de credenciais | Nenhuma chave real incluída em testes, documentação ou variáveis públicas |
| Revisão de incerteza | Banco simulado, OAuth real não homologado e limites do logout registrados |

A IA também escreveu parte dos testes e das correções: esses testes ajudam a detectar regressões, mas não constituem uma auditoria independente. Não atribuímos a Cauã uma revisão manual de cada alteração sem registro dessa revisão. As decisões de produto e a responsabilidade pela aprovação e publicação permanecem com o responsável pelo projeto.

## Testes e evidências

| Área | O que foi verificado | Código |
| --- | --- | --- |
| Sessões | Expiração, assinatura, algoritmo, emissor, audiência e revogação global | [Testes JWT](../../server/src/__tests__/session-revocation.test.ts) |
| OAuth | PKCE/nonce, fluxo inválido e prevenção de vínculo por coincidência de e-mail | [Fluxo](../../server/src/__tests__/oauth-controller.test.ts) · [Identidades](../../server/src/__tests__/oauth-identity.test.ts) |
| Recuperação | Senha atual, hash do código, código incorreto e consumo condicional | [Recuperação](../../server/src/__tests__/account-recovery.test.ts) |
| Autorização | Recusa de alteração/exclusão de tarefa estrangeira, com banco simulado | [Isolamento](../../server/src/__tests__/task-authorization.test.ts) |
| Login e senhas | Comparação para conta inexistente e limite UTF-8 do bcrypt | [Hardening](../../server/src/__tests__/auth-hardening.test.ts) |
| Proteção HTTP | 401/403/413, JSON inválido, cookies, CORS e headers | [HTTP local](../../server/src/__tests__/security-http.test.ts) |
| Limites | 429, Retry-After e capacidade de armazenamento | [Middleware](../../server/src/__tests__/security.middleware.test.ts) |

Os testes HTTP abrem um servidor Express local real, com banco simulado. Isso verifica o encadeamento dos middlewares e as respostas HTTP, sem comprovar persistência e concorrência no PostgreSQL.

## Como reproduzir

Use Node e pnpm nas versões indicadas no [README principal](../../README.md). Configure um ambiente local com credenciais de teste; nunca reutilize segredos de produção.

```sh
pnpm install --frozen-lockfile
pnpm --dir server prisma:generate
pnpm test
pnpm --dir server typecheck
pnpm build:api
pnpm security:check
pnpm audit --prod
```

O carregamento da configuração exige `DATABASE_URL` e `JWT_SECRET` de teste mesmo nas suítes que simulam o banco. Não adicione esses valores ao repositório. Para executar toda a esteira local, use `pnpm preflight` conforme os pré-requisitos do projeto.

A integração com persistência usa `INTEGRATION_DATABASE_URL` apontando exclusivamente para banco PostgreSQL **local descartável**, com nome terminado em `_audit` ou `_test`, já migrado:

```sh
pnpm test:integration
```

Essa integração não foi executada nesta rodada por indisponibilidade da engine Docker/PostgreSQL. O CI possui uma etapa própria; consulte o resultado da execução correspondente antes de considerá-la aprovada.

## O que ainda precisa ser validado

- Login real Google/GitHub, assinatura/JWKS, e-mail não verificado e cookies no navegador publicado.
- Migração e isolamento com PostgreSQL descartável real nesta revisão.
- Revogação individual de tokens: o logout atual apenas remove o cookie do navegador.
- Reautenticação e confirmação antes de alterar e-mail.
- Limites distribuídos, alertas e restauração de backup na infraestrutura publicada.

Não usamos selos de “100% seguro”, “à prova de hackers” ou certificação OWASP. O compromisso é tornar as decisões reproduzíveis e as pendências visíveis.

[Relatório detalhado](../SECURITY-REVIEW.md) · [Política e controles](../../SECURITY.md) · [Ativação do login social](../SOCIAL-LOGIN.md) · [Participação da IA no projeto](../AI_DEVELOPMENT.md)
