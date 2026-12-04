# Arquitetura do SnorksLife

Referência revisada em 03/12/2026. Este documento descreve o código existente; propostas de evolução estão identificadas.

```mermaid
flowchart LR
  U[Pessoa no navegador / PWA] --> W[React 19 + TypeScript / Vercel]
  W -->|HTTPS /api / cookie HTTP-only| P[Proxy de mesma origem]
  P --> A[Express 5 / Render]
  A --> V[Autenticação / origem / rate limit / Zod]
  V --> C[Controllers por domínio]
  C --> S[Serviços de assistente / automações / insights]
  C --> O[Prisma + adapter pg]
  S --> O
  O --> DB[(PostgreSQL / Neon)]
  S -. opcional: texto da pergunta .-> G[Gemini]
  S -. opcional .-> N[Provedor Web Push]
```

## Organização real

- `src/routes/AppRoutes.tsx`: rotas públicas, protegidas e carregamento sob demanda.
- `src/features`: contratos, acesso HTTP e componentes por assunto; não é uma arquitetura de microfrontends.
- `src/pages`: telas; parte da lógica de formulário ainda vive nas páginas.
- `server/src/app.ts`: composição Express; separado de `server.ts` para testes com porta efêmera.
- `server/src/controllers`: HTTP e parte das regras de domínio. Nem todo controller possui camada de serviço própria.
- `server/src/services`: serviços especializados para assistente, automações, vínculos e insights.
- `server/src/validators`: entradas Zod. Autorização por proprietário continua necessária após validar formato.
- `server/prisma`: esquema e sete migrations aditivas/históricas no estado auditado. PostgreSQL local/CI pode variar de versão; produção foi configurada no Neon PostgreSQL 18.

## Fluxo de autenticação

Cadastro/login → validação → bcrypt → JWT HS256 com issuer/audience → cookie HTTP-only. Em produção o cookie usa Secure e SameSite Strict. Middleware identifica a conta e confere versão da sessão derivada do hash da senha. Alterar a senha invalida tokens anteriores; logout limpa o cookie, sem blacklist individual para um token copiado.

Os endpoints privados filtram pelo id autenticado; testes com duas contas cobrem isolamento nos fluxos exercitados. Isso não equivale a uma prova formal de ausência de falhas em todos os endpoints.

## Dados e transações

Finanças guardam centavos inteiros. Relações de conta usam exclusão em cascata. `LifeLink` é uma associação polimórfica validada na aplicação, sem FK em todos os destinos; vínculos órfãos continuam um risco conhecido. Conclusões de hábitos ainda precisam de unicidade robusta sob concorrência e consistência de fuso em todos os módulos.

Confirmação de proposta do assistente e efeitos são reservados transacionalmente para evitar execução dupla nos cenários testados. Isso não torna todos os endpoints de escrita idempotentes.

## IA do produto e IA do desenvolvimento

São contextos diferentes. ChatGPT/Codex apoiou a construção do software. Dentro do produto, o backend resolve consultas determinísticas e usa Gemini opcionalmente; a chave fica no servidor. O texto livre pode sair para o provedor nessa rota. Resultados numéricos vêm do backend. Propostas de escrita exigem confirmação explícita.

## PWA e demonstração

PWA armazena arquivos públicos e chunks visitados; a API não entra no cache do service worker. Não há edição/sincronização offline. A identidade do manifesto e os cookies/chaves legadas foram preservados na mudança de nome.

`/demo` usa exemplos fixos e estado React local. Não consulta registros de usuários nem possui endpoint de demonstração com acesso especial. O bootstrap global da aplicação ainda pode consultar a sessão corrente; isso não alimenta os exemplos. `/case-study` apresenta decisões e limites, separado das telas privadas.

## Escala: estado e caminho

Hoje: um backend modular em um processo, PostgreSQL gerenciado, limites em memória e scheduler no processo Express. Não existem Redis compartilhado, fila durável ou garantias de alta disponibilidade.

Ordem proposta para crescimento, guiada por medição: paginação e agregações → índices justificados por planos de consulta → limiter compartilhado → worker/scheduler durável → observabilidade e ensaio de múltiplas instâncias. Não é necessário adotar microserviços para apresentar maturidade técnica.

Veja [decisões](DECISIONS.md), [evidências](EVIDENCE.md) e [operação](OPERATIONS.md).
