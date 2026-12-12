# Segurança — estado após auditoria

[Metodologia e validação assistidas por IA](docs/security/README.md) · [Evidências da revisão atual](docs/SECURITY-REVIEW.md) · [Configuração do login social](docs/SOCIAL-LOGIN.md)

Esta página contém controles e registros históricos. A revisão de 12/12/2026 distingue testes locais executados de homologações pendentes; não representa certificação ou garantia de segurança integral.

## Controles no código

- JWT HS256 com issuer/audience e expiração em sete dias.
- Cookie HTTP-only; Secure e SameSite Strict em produção.
- Verificação do usuário e versão derivada do hash da senha em cada requisição privada.
- Troca de senha revoga sessões anteriores e renova o cookie atual, sem migration adicional.
- Origin guard nas escritas, CORS restrito, rate limits de API/autenticação/assistente e cabeçalhos HTTP.
- Propostas confirmadas por atualização condicional na mesma transação dos efeitos.
- Push restrito a provedores conhecidos e impedimento de transferência de subscription entre contas.
- CSV neutraliza prefixos de fórmula; exportação não inclui hash de senha.
- Logs omitem corpos de erros e endpoints de push; scanner não imprime valores encontrados.

## Validação realizada

O registro histórico do projeto descreve testes unitários e testes com duas contas no PostgreSQL descartável, incluindo isolamento, confirmação concorrente, troca de senha e exportação; consulte EXECUTION_ROADMAP.md. Esses resultados históricos não foram reproduzidos na revisão atual. Em 12/12/2026, passaram 85 testes Vitest e cinco testes Node, incluindo HTTP local com banco simulado. PostgreSQL real e OAuth com provedores publicados continuam pendentes nesta rodada; veja o relatório de evidências.

O aviso GHSA-7589-6fvf-x4pw foi encontrado na dependência transitiva `effect` do Prisma. O workspace fixa a versão corrigida 3.22.1 e o lockfile foi atualizado. Referência: https://github.com/advisories/GHSA-7589-6fvf-x4pw.

## Limites

- Logout limpa o cookie, mas não mantém uma lista de revogação individual de tokens copiados.
- O limiter é em memória; múltiplas instâncias exigem store compartilhado.
- CSP mantém `style-src 'unsafe-inline'` para os estilos existentes.
- Chaves Gemini/VAPID reais não foram configuradas ou expostas nesta auditoria.
- Scanner é heurístico. Não substitui revisão de permissões, segredos do provedor e políticas operacionais.
- Dados reais e o banco original não foram usados nos testes.
- Não há aprovação de produção sem HTTPS, smoke público, backup/restauração e verificações pendentes.
