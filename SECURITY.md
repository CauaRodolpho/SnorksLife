# Segurança — estado após auditoria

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

Foram executados testes unitários e testes reais com duas contas no PostgreSQL descartável. Houve verificação de isolamento, confirmação concorrente, troca de senha e exportação. Consulte EXECUTION_ROADMAP.md para os resultados finais.

O aviso GHSA-7589-6fvf-x4pw foi encontrado na dependência transitiva `effect` do Prisma. O workspace fixa a versão corrigida 3.22.1 e o lockfile foi atualizado. Referência: https://github.com/advisories/GHSA-7589-6fvf-x4pw.

## Limites

- Logout limpa o cookie, mas não mantém uma lista de revogação individual de tokens copiados.
- O limiter é em memória; múltiplas instâncias exigem store compartilhado.
- CSP mantém `style-src 'unsafe-inline'` para os estilos existentes.
- Chaves Gemini/VAPID reais não foram configuradas ou expostas nesta auditoria.
- Scanner é heurístico. Não substitui revisão de permissões, segredos do provedor e políticas operacionais.
- Dados reais e o banco original não foram usados nos testes.
- Não há aprovação de produção sem HTTPS, smoke público, backup/restauração e verificações pendentes.
