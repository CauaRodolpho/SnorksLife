# Guia de entrevista e avaliação

Este é um roteiro de estudo, não uma declaração de domínio já demonstrado. Praticar explicações com o código aberto e executar os experimentos.

| Pergunta | Arquivo para investigar | Experimento / ponto a explicar |
|---|---|---|
| Como outra pessoa é impedida de ler meus dados? | middleware auth, controllers, api-integration | Login em duas contas; request com id da outra retorna rejeição/ausência. |
| Por que cookie e proxy? | http.ts, auth.controller, vercel.json | Secure/HTTP-only/Strict, origem e limitações de cookies cross-site. |
| O que muda quando a senha muda? | jwt.ts, auth.middleware, account controller | Versão derivada da senha e invalidação da sessão anterior. |
| A IA pode executar qualquer coisa? | assistant controller/services | Intenção, proposta, confirmação, validação e transação. |
| O que um teste realmente comprova? | getting-started.test, account-recovery.test | Entrada, resultado esperado e uma alteração que faria o teste falhar. |
| Onde a arquitetura encontra seu primeiro limite? | security.middleware, server.ts | Limiter em memória, scheduler no processo e paginação. |
| Como você sabe que o backup serve? | backup-drill.mjs | Restaurar e verificar conteúdo; distinguir ensaio sintético de recuperação de produção. |
| Como mediu desempenho? | local-load.mjs e JSON de resultados | Dataset, concorrência, percentis, erros e ambiente; não extrapolar para usuários. |
| Como o app funciona offline? | public/sw.js | Shell e fallback; dados pessoais e escrita continuam online. |
| O que foi seu e o que veio da IA? | AI_DEVELOPMENT.md | Exemplos concretos, decisões e lacunas de conhecimento. |

## Exercícios

1. Explicar um request do clique ao banco sem ler um texto pronto.
2. Reproduzir um teste de isolamento e explicar cada asserção.
3. Descrever uma alternativa rejeitada e seu custo, sem inventar discussão histórica.
4. Propor paginação para um módulo e listar contratos que mudariam.
5. Explicar por que compilar não prova publicação, segurança ou usabilidade.

Solicitar revisão de outra pessoa e marcar pontos que ainda não consegue explicar. A preparação técnica foi criada; a prática e uma entrevista humana não podem ser executadas pelo agente no lugar do autor.
