# LifeTracker V1.0 — Checklist de lançamento

## Obrigatório
- [ ] `pnpm prod:validate`
- [ ] `pnpm preflight`
- [ ] migrations aplicadas
- [ ] `/api/health` = 200
- [ ] `/api/ready` = 200
- [ ] HTTPS válido
- [ ] login e logout funcionando
- [ ] cookies Secure funcionando
- [ ] CRUDs principais validados
- [ ] backup configurado
- [ ] exportação e exclusão de conta testadas
- [ ] mobile testado
- [ ] PWA instalável
- [ ] smoke test passando

## Opcional na primeira publicação
- [ ] Gemini Free Tier configurado
- [ ] Web Push/VAPID configurado
- [ ] domínio customizado definitivo

## Critério de V1.0
Não considerar o deploy concluído apenas porque os containers estão “up”.
A versão está pronta quando preflight + smoke test + fluxo manual crítico estiverem aprovados.
