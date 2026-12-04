# Operação, testes e crescimento

## Verificações reproduzíveis

`pnpm preflight` executa tipos frontend/API, Vitest, testes Node do smoke, builds, orçamento de chunks e scanner heurístico de segredos. Prisma Client precisa ter sido gerado após instalar dependências.

Para integração, configure `INTEGRATION_DATABASE_URL` exclusivamente em PostgreSQL local descartável, com nome terminado em `_audit` (serve para as três suítes), aplique migrations e execute:

```sh
pnpm test:integration
pnpm test:readiness
pnpm test:load:local
```

O ensaio de carga cria uma conta sintética e 220 registros (100 tarefas, 100 transações e 20 hábitos), faz 120 leituras HTTP em concorrências de 1/4/8 e remove sua própria conta no finally. Não aplica carga ao domínio público. O relatório inclui p50/p95, erros e throughput apenas nesse cenário; o limiter de produção não é desativado. Não é um teste de saturação.

## Integração contínua

`quality.yml`: instalação congelada, Node 22, PostgreSQL 18 descartável, geração de cliente, migrations, preflight, integração, recuperação, carga e ensaio de backup. Não usa credenciais de produção. Tem permissões read-only, tempo máximo e cancelamento de runs concorrentes por branch. O artefato contém métricas sintéticas e expira após sete dias.

`availability.yml`: amostra diária e disparo manual de readiness + smoke público. Aguarda o cold start antes das verificações. É uma checagem pontual, sem medição de SLA, central de alertas ou garantia de execução no minuto marcado. Notificações dependem das preferências nativas do GitHub. Nenhuma mensagem é enviada pelo projeto a contatos externos.

Referência: [serviços containerizados no GitHub Actions](https://docs.github.com/en/actions/tutorials/use-containerized-services).

## Backup: três coisas diferentes

1. `backup:db`: wrapper de `pg_dump` com conexão direta em variável de ambiente; gera arquivo privado em `backups/`, ignorado pelo Git. Exige cliente compatível com o servidor. O script não criptografa o arquivo.
2. `restore:db`: wrapper de `pg_restore`, restrito a destino local `_restore_test`, sem `--clean`.
3. `backup:drill`: ensaio automatizado com duas bases sintéticas e uma sentinela num contêiner Docker rotulado. Não copia nenhuma conta real e não valida a totalidade de um backup da aplicação.

Exemplo de ensaio: defina `AUDIT_PG_CONTAINER` com o nome do contêiner descartável e `AUDIT_PG_USER` com o usuário local; execute `pnpm backup:drill`. O contêiner exige label `snorkslife.purpose=backup-drill` ou o rótulo legado da auditoria.

**Backup automático de produção não foi ativado.** Antes de fazê-lo: escolher destino com acesso restrito e criptografia, política de retenção, tratamento de exclusões e rotina de teste; configurar credenciais somente na plataforma; definir e testar objetivos de recuperação. Não publicar dumps nem armazená-los como artefatos públicos de CI. Não há RPO/RTO medidos para produção.

## Incidente e rollback

Registrar horário, request id e passos sem conteúdo pessoal. Executar smoke e consultar logs dos provedores. Comparar com a versão estável; manter banco/migrations preservados. Reverter frontend não desfaz migrations. Comunicar apenas impacto confirmado. Para exposição de dados, aplicar o procedimento e avaliação jurídica descritos em `BETA_READINESS.md`.

## Escala e pendências

- Antes de múltiplas instâncias: rate limit compartilhado, coordenação durável do scheduler e avaliação das conexões.
- Antes de históricos grandes: paginação, agregações e planos de consulta.
- Antes de prometer lembretes críticos: serviço sempre ativo e estratégia de retry/observabilidade.
- Antes de ampliação pública: revisão jurídica, teste humano, Android/iPhone, operação de backup e alertas.

E-mail de recuperação, marca registrada, IA externa real e Web Push físico não são declarados concluídos por esta entrega.
