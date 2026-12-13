# Confirmação de e-mail e ativação dos provedores

O cadastro com senha não comprovava controle do endereço. O novo fluxo adiciona confirmação por link antes de emitir uma sessão, obrigatoriamente. `EMAIL_VERIFICATION_REQUIRED=false` não permite ignorar a confirmação.

## O que foi implementado

- Cadastro cria a conta sem sessão e solicita confirmação.
- Login correto com conta não confirmada retorna 403. APIs privadas também recusam sessões antigas de conta não confirmada quando o recurso está ativo.
- Link com 256 bits aleatórios, somente hash no banco, expiração de 30 minutos e consumo atômico de uso único.
- Segredo no fragmento da URL, removido pelo frontend. Ao abrir o link, a página envia POST, valida e recebe uma sessão HTTP-only; então abre `/dashboard` (sujeito ao onboarding existente). Um GET isolado não consome o token; scanners que executam JavaScript podem consumi-lo.
- Reenvio exige e-mail e senha corretos, limite de taxa e cooldown de 60 segundos por usuário aplicado atomicamente no banco.
- Contas OAuth novas recebem confirmação somente após o provedor informar e-mail verificado. Uma identidade já vinculada só confirma o endereço local se ele coincidir com o endereço retornado pelo provedor.
- Mudança de endereço invalida confirmação/token. Com verificação obrigatória ativa, mudança de e-mail fica bloqueada até existir um fluxo próprio de confirmação do novo endereço.

## Ativação na API Render

O envio inicial foi preparado para [Resend](https://resend.com/docs/api-reference/emails/send-email). O proprietário precisa ter um remetente/domínio autorizado e uma chave de envio; não inclua chaves em commits ou no chat.

1. Aplicar a migração aditiva no deploy: `pnpm --dir server db:deploy`. Nenhuma conta/dado é apagado, e endereços existentes não são marcados como confirmados artificialmente.
2. Configurar `RESEND_API_KEY` e `AUTH_EMAIL_FROM` nas variáveis privadas da API, com remetente autorizado no serviço. Validar entrega de e-mail com uma conta de homologação.
3. Após validar a entrega, o cadastro fica disponível quando a API tiver chave/remetente. Sem essas configurações, o cadastro é recusado com 503 antes de criar conta. O login por senha e as APIs privadas sempre recusam e-mail não confirmado.
4. Contas locais existentes deverão entrar com a senha e usar “Enviar link de confirmação”. Os dados ficam preservados.

A confirmação é obrigatória; o envio permanece indisponível até essa configuração existir. Contas OAuth continuam usando o e-mail verificado pelo provedor. Não confundir código implementado com entrega de e-mail operacional. Tokens nunca devem aparecer nos logs de erro ou respostas da API.

## Google e GitHub

Os ícones agora ficam visíveis. Um botão indisponível é desabilitado e acompanhado de aviso; isso não significa autenticação funcionando.

Configure exclusivamente na **API Render**:

- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`.
- `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET`.
- `CLIENT_URL=https://lifetracker-ruddy.vercel.app` (ou a origem pública real).

Callbacks a cadastrar nos aplicativos oficiais, se essa for a origem pública:

```text
https://lifetracker-ruddy.vercel.app/api/auth/oauth/google/callback
https://lifetracker-ruddy.vercel.app/api/auth/oauth/github/callback
```

Se `OAUTH_CALLBACK_ORIGIN` estiver definido, use essa origem nos callbacks. Nunca use segredos em `VITE_*`. [Instruções completas](SOCIAL-LOGIN.md).

## Validação desta alteração

Testes locais com mocks verificam bloqueio de sessão antes da confirmação, cadastro sem cookie, hash/expiração do link, cooldown, falha de entrega e consumo condicional. Não houve envio real, configuração de conta Resend ou autenticação real em Google/GitHub nesta execução. A máquina não disponibilizou acesso de navegador para configurar os provedores.
