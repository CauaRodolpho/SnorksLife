# Entrar com código por e-mail

Fluxo para contas já cadastradas: informar e-mail → receber seis dígitos → validar → tela de boas-vindas → continuar ao painel. Não cria contas automaticamente nem muda o consentimento do GitHub. Para uma conta nova, use o cadastro ou GitHub.

## Controles

- Código criptograficamente aleatório de seis dígitos, inclusive zeros à esquerda; expira em 10 minutos.
- Somente HMAC-SHA256 no banco, com chave privada da API e contexto de e-mail/versão da senha. Troca de senha ou de e-mail invalida códigos antigos.
- Até cinco tentativas por geração, incrementadas atomicamente antes da comparação. Código consumido por atualização condicional: uma única confirmação pode criar sessão.
- Cooldown de 60 segundos no banco por usuário, compartilhado entre instâncias; limites de autenticação por IP também se aplicam.
- Reenvio substitui o código anterior. Falha de entrega invalida o código, preservando cooldown.
- Resposta de solicitação genérica para conta ausente, cooldown e falha de entrega. A API não expõe o código, remetente, destinatário ou chave em logs. A duração da resposta ainda pode variar conforme envio; não há garantia de eliminação de canais de tempo.
- Somente após confirmação a API emite o cookie HTTP-only e marca o e-mail como verificado. Solicitar o código nunca autentica.

## Ativação de produção — ainda necessária

1. Criar/configurar um serviço Resend com domínio/remetente autorizado. Referência: [API oficial de envio](https://resend.com/docs/api-reference/emails/send-email).
2. Na API Render, configurar `RESEND_API_KEY` e `AUTH_EMAIL_FROM` como variáveis privadas; nunca usar `VITE_*` nem colar chaves em mensagens ou commits.
3. Aplicar a migração aditiva pelo deploy. Não apaga contas nem dados.
4. Habilitar `EMAIL_CODE_LOGIN_ENABLED=true`. Sem chave/remetente, a API recusa essa configuração no início. O padrão é `false`.
5. Após deploy, validar entrega real, código incorreto, expiração, reenvio, uso único, boas-vindas e saída da conta com uma conta de homologação.

O recurso não depende de `EMAIL_VERIFICATION_REQUIRED=true`. A confirmação por link agora é obrigatória no cadastro local, independentemente desse parâmetro legado. A opção “Entrar com código por e-mail” só é oferecida quando `/api/auth/providers` informa `emailCode: true`; acessar a rota diretamente sem configuração retorna indisponibilidade.

## Testes

Testes locais com banco/serviço de envio simulados verificam hash contextual, seis dígitos, validade, orçamento de tentativas, cooldown, falha de entrega, conta ausente, separação entre contas e consumo condicional. Testes de controller verificam recusa sem configuração, formato inválido e emissão de cookie sem expor hash de senha. A suíte de integração foi estendida para verificar expiração/concorrência/uso único em PostgreSQL descartável no CI; seu resultado deve ser conferido no commit correspondente.

Não foi enviado e-mail real nesta implementação. As simulações não comprovam entrega nem configuração do remetente de produção.
