# Login Google/GitHub e revogação de sessões

[Confirmação de e-mail e ativação dos botões](EMAIL-VERIFICATION.md). Ícones visíveis não equivalem a provedores configurados; botões indisponíveis ficam desabilitados até a API anunciar configuração válida.

Esta alteração preserva contas e dados. Nenhuma exclusão ou redefinição de banco é necessária.

## Experiência de acesso aprovada

O login GitHub segue o consentimento padrão do provedor. Uma pessoa sem autorização concede `read:user` e `user:email` no GitHub; em acessos seguintes, o GitHub pode reutilizar a autorização e a sessão existentes. O aplicativo não força um novo consentimento a cada entrada nem solicita acesso a repositórios.

Depois do retorno OAuth, o usuário vê uma tela de boas-vindas em `/login?welcome=1`. Nome e iniciais são obtidos da sessão validada, sem gravar uma identidade presumida no navegador. “Continuar para meu painel” consulta novamente `/auth/me` antes de navegar; “Usar outra conta” encerra a sessão local. Essa tela não é um segundo fator nem substitui autenticação. Uma visita direta ao painel com sessão válida continua sujeita às proteções normais das rotas.

Após validar o retorno, consultar a identidade e exigir e-mail primário verificado pelo GitHub, o SnorksLife cria ou encontra a conta vinculada e emite sua sessão. Não exige um segundo link por e-mail do SnorksLife para esse login social. A confirmação por link para contas locais é uma configuração separada. Excluir uma conta no banco do SnorksLife não revoga a autorização guardada pelo GitHub.

## Emissor do GitHub (RFC 9207)

O emissor esperado para o parâmetro `iss` no retorno do GitHub é `https://github.com/login/oauth`, e não apenas `https://github.com`. O valor incorreto foi reproduzido em teste gerando `stage: flow` e `OAUTH_INVALID_RESPONSE`, antes da troca de código. O controller agora valida o emissor correto e exige sua presença; os testes recusam emissor ausente, domínio falso e o valor incorreto anterior. Referência complementar: [relato reproduzível do mesmo comportamento](https://github.com/langfuse/langfuse/issues/13091).

Validação local desta correção: 95 testes Vitest aprovados. Isso inclui respostas GitHub simuladas com `iss`; a autorização com uma conta real em produção continua dependendo do teste após o deploy.

## Ativação

1. Crie um cliente OAuth de aplicação web no Google e um OAuth App no GitHub. Configure apenas os escopos solicitados: Google `openid email profile`; GitHub `read:user user:email`.
2. Configure os segredos **somente na API**, nunca em variáveis `VITE_*`, commits ou mensagens. Cada provedor exige seu par `*_CLIENT_ID` e `*_CLIENT_SECRET`.
3. Cadastre os callbacks exatos `https://SEU-DOMINIO/api/auth/oauth/google/callback` e `https://SEU-DOMINIO/api/auth/oauth/github/callback`. Por padrão o domínio vem de `CLIENT_URL`; se a API usa outro domínio, configure `OAUTH_CALLBACK_ORIGIN`. Localmente use `http://localhost:3333` nesse campo. O frontend e a API devem compartilhar o mesmo site em produção para os cookies de sessão existentes funcionarem.
4. Aplique a migração aditiva com `pnpm --dir server db:deploy`, após backup e validação em ambiente de teste. Ela cria apenas a tabela de identidades OAuth.
5. Publique a API e o frontend. Sem credenciais, os respectivos botões ficam ocultos e as rotas de início recusam o provedor.
6. Valide com contas de teste reais nos dois provedores: entrar, sair, cancelar consentimento, expirar fluxo e tentar conta com e-mail já cadastrado.

## Desconectar todas as sessões

O primeiro deploy desta versão rejeita tokens antigos sem `epoch`. Para novos resets, altere `SESSION_EPOCH` para um valor novo e mantenha-o idêntico em **todas** as instâncias da API; reinicie-as juntas. Não reutilize valores antigos. Isso invalida os cookies no próximo acesso protegido, mantendo usuários e dados. Não execute `db:reset`.

## Proteções e limites

- Fluxo Authorization Code com PKCE S256, state assinado de cinco minutos e cookie HTTP-only, além de nonce e assinatura do ID token no Google.
- E-mail verificado exigido. Identidade persistida pelo identificador estável do provedor, nunca só pelo e-mail.
- Uma conta local existente não é vinculada automaticamente por coincidência de e-mail. Ela continua entrando pelo método original. Vinculação autenticada será um fluxo separado.
- Tokens Google/GitHub não são armazenados nem enviados ao frontend. Sessões continuam com cookies HTTP-only e verificação de versão da senha.
- OAuth comprova controle da conta no provedor, não identidade civil. Não há garantia de proteção absoluta.
- Os testes automatizados usam mocks e verificam revogação, isolamento e recusas do protocolo. Login real, cookies no domínio publicado e migração precisam do teste de homologação descrito acima.

Referências: [Google OAuth](https://developers.google.com/identity/protocols/oauth2/web-server), [GitHub OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps).
