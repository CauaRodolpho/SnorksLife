# Fase 34 — Testes, Performance, Acessibilidade e Otimização

## Performance
- Rotas privadas agora usam `React.lazy` + `Suspense`.
- Vite separa chunks principais de React e Framer Motion.
- CSS code splitting habilitado.
- Source maps desabilitados no build de produção.
- `bundle:check` falha se um chunk JS ultrapassar 700 KB ou CSS ultrapassar 250 KB.

## Testes adicionados
- cálculo percentual dos insights;
- níveis do attention score;
- validação de automações;
- tipos permitidos nas integrações;
- suíte de segurança existente mantida.

## Acessibilidade
- `:focus-visible` global;
- suporte a `prefers-reduced-motion`;
- Command Palette com `aria-labelledby`, `listbox`, `option` e `aria-selected`;
- navegação por teclado já existente permanece.

## Comandos
```bash
pnpm test
pnpm typecheck
pnpm --dir server typecheck
pnpm build
pnpm bundle:check
pnpm build:api
pnpm quality
pnpm preflight
```

## Checklist manual obrigatório antes da V1.0
- [ ] cadastro e login
- [ ] onboarding
- [ ] CRUD de financeiro
- [ ] CRUD de treinos
- [ ] nutrição e água
- [ ] hábitos e conclusões
- [ ] tarefas e metas
- [ ] calendário
- [ ] Assistente local
- [ ] Assistente Gemini (quando chave disponível)
- [ ] ações com confirmação
- [ ] automações
- [ ] insights
- [ ] conexões entre módulos
- [ ] exportação JSON/CSV
- [ ] exclusão da conta
- [ ] Web Push
- [ ] instalação PWA
- [ ] offline banner
- [ ] mobile 320px+
- [ ] teclado e foco visível
- [ ] tema claro/escuro

## Limite desta fase
Os testes automatizados ainda não substituem E2E real com navegador + PostgreSQL. A Fase 35 deve executar o preflight e smoke tests no ambiente de deploy antes de chamar a aplicação de V1.0.

## Auditoria de 01/12/2026

Consulte EXECUTION_ROADMAP.md para resultados executados. Os testes automatizados passaram, mas o checklist manual desta página não foi integralmente concluído: Gemini real, push, Android e publicação continuam pendentes. Não interpretar as descrições históricas das fases como aprovação de produção.
