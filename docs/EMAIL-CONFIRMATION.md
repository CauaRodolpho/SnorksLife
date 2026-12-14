# Confirmação de e-mail — SnorksLife

## Página publicada

Endereço: https://lifetracker-ruddy.vercel.app/auth/firebase/action

A página usa a identidade do SnorksLife, o slogan “Sua rotina, com mais clareza.” e uma apresentação do propósito: organizar tarefas, criar hábitos e acompanhar objetivos com pequenos passos no ritmo de cada pessoa.

O código de confirmação só é aplicado após o clique da pessoa. O aplicativo verifica que a ação é de confirmação de e-mail. O código sai da barra de endereço, e URLs de retorno recebidas no link não controlam o redirecionamento. A sessão só abre depois da verificação do token pela API. Em outro navegador ou com outra conta local, a pessoa confirma o e-mail e recebe a orientação de entrar com sua senha.

## Bloqueio observado no Firebase

Em Authentication → Modelos → Verificação de endereço de e-mail, o corpo do modelo é desabilitado. Uma tentativa de salvar nome do remetente e assunto também foi recusada pelo console com:

> As atualizações de modelos de e-mail não estão disponíveis para este projeto.

O Firebase direciona ao suporte. Portanto **nenhuma personalização do modelo foi salva** nesta tentativa. O link acionável permanece no handler padrão do Firebase. O endereço de continuação definido pelo SDK já aponta para a página do site; a pessoa pode chegar a ela após a confirmação padrão.

Para o link abrir diretamente na página do SnorksLife, após liberar as atualizações no Firebase, configurar em **Personalizar URL acionável** somente no modelo de verificação:

    https://lifetracker-ruddy.vercel.app/auth/firebase/action

Não aplicar essa URL aos modelos de redefinição de senha ou recuperação de endereço: esta página trata apenas verificação de e-mail.

## Campos preparados para quando o Firebase permitir

- Nome do remetente: **SnorksLife**
- Assunto: **Confirme seu e-mail no SnorksLife — Sua rotina, com mais clareza.**
- Idioma: português do Brasil (o SDK já define `pt-BR`).
- Endereço do remetente: manter o endereço Firebase até existir domínio próprio verificado.

## Texto detalhado proposto

O texto abaixo está preparado, mas **não está ativo no envio**. O corpo personalizado exige um serviço de envio próprio integrado aos links gerados pelo Firebase Admin; não substituir o fluxo atual por uma solução sem remetente verificado.

**Assunto:** Confirme seu e-mail e dê o primeiro passo no SnorksLife

Olá, [nome]!

Bem-vindo ao SnorksLife.

**Sua rotina, com mais clareza.**

Criamos um espaço para você organizar tarefas, criar hábitos e acompanhar seus objetivos em um só lugar. Nosso propósito é ajudar você a dar pequenos passos com intenção, respeitando seu ritmo e aquilo que importa no seu dia.

Para concluir seu cadastro, confirme que este endereço de e-mail é seu:

**Confirmar meu e-mail** → [link de uso único gerado pelo Firebase]

Ao confirmar, você poderá continuar para seu painel. Se abrir o link em outro navegador, entre com seu e-mail e senha para acessar sua conta.

Se você não criou uma conta no SnorksLife, pode ignorar esta mensagem. Nunca solicitamos sua senha por e-mail.

Um passo de cada vez.

Equipe SnorksLife

Fontes: [Personalização de modelos](https://support.google.com/firebase/answer/7000714?hl=en), [Handler personalizado](https://firebase.google.com/docs/auth/custom-email-handler), [Links de ação pelo Admin SDK](https://firebase.google.com/docs/auth/admin/email-action-links).
