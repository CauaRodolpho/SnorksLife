# Google e cadastro por e-mail: comportamento de produção

## Google

Usamos OAuth/OIDC oficial, com Authorization Code, PKCE S256, state, nonce, validação de assinatura via JWKS e conferência de audiência e emissor. A identidade é obtida pelo identificador estável `sub`. Não é possível substituir as credenciais do aplicativo por uma chave pública genérica de plugin.

No [Google Auth Platform](https://console.cloud.google.com/auth/overview), o proprietário precisa selecionar/criar o projeto, configurar consentimento e criar um cliente **Aplicativo da Web**. O redirect autorizado deve corresponder exatamente a:

```text
https://lifetracker-ruddy.vercel.app/api/auth/oauth/google/callback
```

Se a origem pública for outra, use a origem configurada em `CLIENT_URL` ou `OAUTH_CALLBACK_ORIGIN`. Configure `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` somente na API Render. No modo de teste, os usuários de teste precisam ser permitidos na configuração do Google. A ativação para outras pessoas depende também da configuração de audiência/publicação do aplicativo.

Referência: [Google OAuth para aplicações web](https://developers.google.com/identity/protocols/oauth2/web-server).

Os testes locais simulam token endpoint, JWKS e userinfo com assinatura RSA real e verificam sucesso, nonce incorreto, audiência incorreta, assinatura inválida e e-mail não verificado. Não comprovam configuração ou login real no Google Cloud.

## Cadastro normal

1. Nome + e-mail + senha são validados na API.
2. Sem serviço de envio configurado, o cadastro é recusado com 503, sem criar usuário nem sessão.
3. Com envio configurado, a conta é criada **pendente**, com senha em hash; não recebe cookie de sessão nem acesso a dados privados.
4. A pessoa recebe um link com segredo aleatório de uso único e validade de 30 minutos. Somente o hash fica no banco.
5. Ao abrir o link, o frontend remove o segredo da URL, faz POST e recebe uma sessão HTTP-only somente se a confirmação atômica for bem-sucedida.
6. O frontend abre `/dashboard`, sujeito às regras de onboarding já existentes. Link reutilizado, expirado ou inválido não autentica.

Validar o formato do endereço não prova sua existência. O clique no link ou o código correto recebido no endereço é a evidência de controle da caixa postal. Um endereço de qualquer provedor pode ser usado se receber a mensagem. Falha de entrega mantém a conta pendente.

O login por senha e as APIs privadas recusam e-mail não confirmado, inclusive com sessão antiga. O parâmetro legado `EMAIL_VERIFICATION_REQUIRED=false` não desativa essa exigência. Usuários de Google/GitHub continuam usando o e-mail verificado pelo provedor, sem um segundo link do SnorksLife.

## Envio ainda precisa de ativação

Na API Render, configure `RESEND_API_KEY` e `AUTH_EMAIL_FROM` de um remetente/domínio autorizado no Resend. Não coloque credenciais em commits, no frontend ou no chat. O recurso só deve ser anunciado como operacional após validar entrega real e o retorno ao site.

O login por código separado continua opcional por `EMAIL_CODE_LOGIN_ENABLED`; não é necessário habilitá-lo para cadastrar e confirmar uma conta por link.

## Evidências

Testes locais cobrem cadastro recusado sem serviço, cadastro pendente sem cookie, senha recusada antes da confirmação, API privada recusada com sessão não confirmada e cookie seguro emitido após token válido. A integração PostgreSQL do CI cria duas contas, captura mensagens em transporte simulado, confirma links por HTTP real e verifica isolamento; o serviço externo de e-mail continua simulado.

Não há alegação de entrega real ou autenticação Google homologada nesta alteração. Ambas dependem das contas/configurações do proprietário.
