# Publicação do LifeTracker

## Estado

A publicação externa ainda não foi executada. As configurações são preparadas para revisão e exigem contas e variáveis reais do proprietário. Não há cobrança ativada pelo projeto.

## Frontend — Vercel

1. Publique este diretório em um repositório Git do proprietário.
2. Importe o repositório na Vercel. Root Directory: `.` se este diretório for a raiz do repositório; caso seja incluído em outro repositório, escolha a pasta que contém este `package.json`.
3. Framework: Vite. Instalação: `pnpm install --frozen-lockfile --prod=false`. Build: `pnpm build`. Output: `dist`. Node: 22.
4. Configure `VITE_API_URL=/api`. Nunca configure JWT, banco ou chave Gemini como variável `VITE_`.
5. Hospede a API antes de liberar os fluxos autenticados. Defina `API_ORIGIN` com a origem HTTPS real e execute `pnpm deploy:vercel:prepare`. Revise e versione o `vercel.json` resultante.
6. Configure `CLIENT_URL` na API com a origem exata do frontend.

O proxy `/api` deve preceder o fallback SPA. O arquivo inicial deixa `/api` fora do fallback para que uma configuração ausente não responda HTML fingindo ser uma API. Cookies Strict exigem validar a mesma origem pública; não substitua o proxy por uma chamada cross-site sem revisar a estratégia.

## Backend — Express persistente

`render.yaml` prepara uma alternativa de demonstração gratuita. Confira o plano na interface antes de confirmar a criação. Configure:

- `NODE_ENV=production`
- `DATABASE_URL`: conexão PostgreSQL do proprietário, com TLS conforme o provedor
- `JWT_SECRET`: aleatório, mínimo de 48 caracteres
- `CLIENT_URL`: origem HTTPS pública exata
- `TRUST_PROXY=1` somente atrás do proxy confiável da hospedagem
- Gemini e VAPID são opcionais, exclusivos do servidor

O serviço gera Prisma e compila durante o build. O comando de inicialização aplica migrations existentes antes de iniciar a API. Para escala, separe essa execução para um único job de entrega.

Render gratuito suspende o processo após inatividade; o scheduler não executa enquanto ele estiver suspenso. A recuperação atual contempla horários já passados no mesmo dia, não todos os dias anteriores. Esta opção serve para demonstração sem promessa de lembretes pontuais.

Express também pode usar Vercel Functions, mas o scheduler de processo não deve ser transferido sem uma decisão explícita de cron/worker durável. Essa adaptação não foi feita.

## PostgreSQL gerenciado

Neon ou Supabase são candidatos. Use URL e requisitos TLS oficiais do serviço; configure pool de conexões compatível com o plano e teste Prisma antes da publicação. Não exponha PostgreSQL diretamente à internet por uma porta aberta sem controle.

Planos gratuitos têm limites de armazenamento, compute, conexões, suspensão e recuperação. Não trate free tier como SLA nem backup contratado. Mantenha exportação/backup próprio e teste restauração em outra instância.

## Docker Compose

```sh
pnpm prod:validate
pnpm preflight
docker compose --env-file .env.production.compose -f compose.prod.yml build
```

Somente depois das validações e configuração real de HTTPS:

```sh
pnpm prod:up
```

O container da API executa como usuário sem privilégios. O contexto de build da API é a raiz do workspace; não construa `server/Dockerfile` com contexto `server/`. Os builds usam lockfile congelado e o cliente Prisma ESM.

A configuração Compose foi validada localmente. A tentativa de construir a imagem da API encontrou `EAI_AGAIN registry.npmjs.org` dentro do Docker; o build de imagem permanece pendente de rede/DNS funcional. Isso não é um build de imagem aprovado.

## Aceite antes da demonstração

- Typechecks, testes, builds e bundle budget passando.
- Integração em PostgreSQL descartável passando.
- Migrations preservadas e aplicadas no banco de destino.
- Health/readiness, autenticação, CRUD e isolamento entre contas funcionando no domínio HTTPS.
- Cookies e verificação de origem conferidos através do proxy.
- `APP_URL` configurado e `pnpm smoke` aprovado; o smoke valida conteúdo/MIME, não apenas HTTP 200.
- Política de privacidade e retenção definidas; backup e restauração testados.
- Instalação PWA, atualização e push validados em dispositivo real quando oferecidos.

## Backup e rollback

`scripts/backup-postgres.sh` e `scripts/restore-postgres.sh` usam ferramentas PostgreSQL. Teste restauração somente em banco separado. Não rode reset ou restauração em dados reais durante auditoria.

Código pode voltar ao commit estável anterior; migrations aplicadas são forward-only. Não apague migrations antigas para tentar reverter schema.

## Referências oficiais

- [Express na Vercel](https://vercel.com/docs/frameworks/backend/express)
- [Limites gratuitos do Render](https://render.com/docs/free)
- [Planos Neon](https://neon.com/pricing)
- [Planos Supabase](https://supabase.com/pricing)
