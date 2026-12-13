# Firebase Authentication — ativação e limites

Alternativa ao remetente próprio Resend para cadastro por e-mail/senha, verificação e Google. O Firebase envia as mensagens de autenticação usando seu remetente padrão, sujeito a quotas e proteções contra abuso. O banco de dados do produto continua no Neon. Não foi criado nem configurado um projeto Firebase real nesta implementação.

## Arquitetura

1. O SDK web oficial cria a conta ou autentica no Firebase. A senha dessa conta é enviada ao Firebase, não ao servidor do SnorksLife.
2. O cadastro envia confirmação e mantém a conta pendente no Firebase. Nenhum usuário correspondente é criado no Neon e nenhum cookie de acesso é emitido antes de confirmar.
3. O navegador envia um ID token para `POST /api/auth/firebase/session`.
4. A API valida com Firebase Admin: assinatura, emissor, audiência, expiração, revogação/conta desabilitada e e-mail confirmado. Também exige autenticação recente (10 minutos), permitindo somente provedores password/Google.
5. A identidade é vinculada por `firebase:<projectId>` + UID, nunca por coincidência de e-mail. Um conflito com conta local/GitHub existente retorna 409, preservando o método original; não há fusão automática.
6. A API cria o cookie HTTP-only já usado no produto e devolve somente os campos públicos do usuário. O SDK é desconectado após a troca bem-sucedida; tokens Firebase não são armazenados no Neon.

## Configurar no console

1. Abra [Firebase Console](https://console.firebase.google.com/) e crie/selecione um projeto SnorksLife. Analytics e Firestore não são necessários para esta integração.
2. Em **Authentication → Sign-in method**, ative **Email/Password** e **Google**, configurando e-mail de suporte e consentimento solicitado pelo Google.
3. Em **Authentication → Settings → Authorized domains**, adicione `lifetracker-ruddy.vercel.app` e, se for testar localmente, `localhost`. Use o domínio público real caso tenha mudado.
4. Cadastre um aplicativo **Web** nas configurações do projeto e obtenha a configuração pública.
5. Nas variáveis do frontend Vercel, configure os quatro valores públicos do mesmo aplicativo:

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_APP_ID
```

Use o `authDomain` padrão `<projectId>.firebaseapp.com` nesta configuração. Faça novo build/deploy da Vercel depois de alterar `VITE_*`.

6. Na API Render, configure:

```text
FIREBASE_PROJECT_ID
FIREBASE_SERVICE_ACCOUNT_JSON
```

O segundo valor é o **JSON privado** de uma conta de serviço do mesmo projeto. Configure-o diretamente na hospedagem, sem colar em mensagens, commits, frontend ou variáveis `VITE_*`. Prefira uma conta de serviço dedicada com permissões mínimas para consultar os usuários do Firebase Auth; a verificação de revogação precisa dessa consulta. A criação/gestão da credencial deve ser feita pelo proprietário no console oficial.

7. Publique API e frontend. `/api/auth/providers` só anuncia Firebase quando as variáveis da API existem; o frontend também exige configuração pública completa e mesmo projectId antes de oferecer o método.
8. Em **Authentication → Templates → Email address verification**, configure o URL de ação para:

```text
https://lifetracker-ruddy.vercel.app/auth/firebase/action
```

Configure apenas o template de confirmação nesse URL. Mantenha o handler padrão do Firebase no template de redefinição de senha; ele retorna ao `/login` ao concluir.

Sem customizar o template, o handler padrão Firebase confirma o e-mail e oferece continuar ao aplicativo pelo `continueUrl` configurado pelo SDK.

## Retorno da confirmação

A página valida o `oobCode`, remove os parâmetros da barra de endereço e tenta obter um novo ID token do usuário confirmado. No mesmo navegador, a identidade Firebase pendente pode ser retomada e o painel é aberto após a validação da API. Em outro dispositivo, sem a sessão pendente, ou após 10 minutos sem autenticação recente, o usuário deve entrar novamente com a senha; confirmar um endereço não cria uma sessão arbitrária em qualquer dispositivo.

O SDK usa persistência LOCAL **somente para a identidade pendente entre abas**; limpa o estado Firebase depois da troca por sessão do aplicativo. Nesse intervalo, um refresh token é administrado pelo SDK no armazenamento do navegador. O CSP foi ajustado para os hosts oficiais necessários ao SDK. Não há garantia contra XSS; a configuração Firebase não substitui a proteção da aplicação.

## Contas antigas, recuperação e sessões

- GitHub e o OAuth Google anterior continuam disponíveis quando configurados.
- No login há “Tenho uma conta antiga com senha”, para o método local já existente. Nada migra senhas ou apaga dados automaticamente.
- Recuperação das novas senhas usa o e-mail do Firebase; recuperação de contas locais anteriores continua por código do produto.
- Os controles locais de mudança de senha/código de recuperação não alteram a senha do Firebase. Para essas contas, use a recuperação Firebase. Uma integração desses controles do Perfil com todos os provedores fica como melhoria posterior.
- A revogação Firebase é conferida na troca do token por cookie. Depois, a sessão do SnorksLife segue a expiração/versão da senha local e epoch próprios; desabilitar o usuário só no Firebase não revoga instantaneamente um cookie do SnorksLife já emitido.
- Excluir a conta do Neon não exclui sua identidade Firebase. A gestão da exclusão nos dois sistemas requer um fluxo administrativo separado; um login posterior pode recriar o perfil do produto.

## Validação

135 testes Vitest locais passaram nesta rodada, incluindo identidade confirmada password/Google, projeto incompatível, autenticação antiga, provedor anônimo e recusa do Admin SDK. Os testes de Firebase usam SDK Admin simulado; não comprovam rede, IAM, assinatura real do Firebase ou entrega de e-mail. As suítes anteriores Google OAuth/JWT continuam verificadas separadamente. Tipos, builds e limite de tamanho de bundle passaram. O teste real deve cobrir:

- Cadastro → e-mail recebido → confirmação → painel.
- Tentativa antes de confirmar → acesso negado.
- Link inválido/expirado e reenvio.
- Google pela primeira vez e retorno posterior.
- Recuperação de senha e conflito com conta existente.
- Logout, sessão expirada e acesso em outro navegador.

## Referências

- [Gerenciar usuários e enviar confirmação](https://firebase.google.com/docs/auth/web/manage-users)
- [Validação de ID tokens na API](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
- [Handler de ações de e-mail](https://firebase.google.com/docs/auth/custom-email-handler)
- [Persistência de autenticação](https://firebase.google.com/docs/auth/web/auth-state-persistence)
- [Quotas de autenticação e envio](https://firebase.google.com/docs/auth/limits)

Não há alegação de ativação em produção sem configurar os projetos e executar a homologação real.
