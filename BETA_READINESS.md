# LifeTracker — auditoria de prontidão do beta

Data: 02/12/2026. Objetivo: produto utilizável por pessoas reais. Este documento não é certificação jurídica, teste de carga nem garantia de disponibilidade.

## Etapas e entregas

1. Auditoria: identificadas lacunas de entrada pública, documentos acessíveis sem conta, recuperação de acesso, comunicação de falhas e evidência de restauração.
2. Experiência: página pública com proposta, beta gratuito e limitações; rodapé público em login e app; nomes acessíveis para ações de editar/excluir; mensagens de conexão, referência de erro para suporte e retorno ao login em sessão expirada.
3. Acesso: recuperação por código de 256 bits gerado com senha atual; apenas hash armazenado; consumo atômico e único; troca de senha invalida o código e sessões antigas. Não existe envio automático de e-mail. Contas existentes precisam gerar e guardar um código enquanto ainda têm acesso.
4. Transparência: /privacy, /terms e /help públicos; contato cauarodolpho@gmail.com e WhatsApp já autorizado. Textos descrevem fornecedores, uso do assistente, cookies, exportação/exclusão e limites do beta. São documentos informativos preliminares, não versão jurídica final.
5. Segurança e continuidade: isolamento e controles de escrita conferidos em testes de integração. Utilitário de backup sem credenciais em argumentos e restauração recusada em produção. Dump/restauração PostgreSQL 17 executados em duas bases locais descartáveis, verificando sentinela, sete migrations e ausência de usuários de teste remanescentes.
6. Operação: ajuda pública com verificação de disponibilidade sob demanda, códigos de erro para suporte e procedimento de incidentes neste documento. Sem monitoramento contínuo ou alertas externos configurados.
7. PWA: manifesto, service worker e offline existentes; nova versão do cache para oferecer atualização. Instalação Android/iPhone, permissões push e retomada em aparelho físico ainda precisam de verificação manual.
8. Beta humano: protocolo abaixo pronto. Nenhum participante foi convidado nem resultado humano foi simulado.

## Evidências técnicas

- 47 testes Vitest, incluindo 4 novos testes de recuperação.
- 28 verificações reais da API/PostgreSQL original, com duas contas isoladas.
- 11 verificações adicionais de recuperação: autenticação e senha atual, exportação sem segredo, hash, código incorreto, concorrência, revogação, uso único, nova senha e invalidação por troca normal.
- Um teste de recuperação atingiu corretamente o limite de autenticação (429). A repetição separou grupos independentes por IP local simulado; nenhuma proteção de produção foi reduzida.
- Backup restaurado de lifetracker_audit para lifetracker_restore_test em contêiner descartável. Nenhum dado de produção foi lido, copiado ou restaurado.
- Typechecks, builds, bundle e scanner devem ser confirmados na execução final. Resultado de publicação e navegador será acrescentado após a validação.

## Pendências antes de divulgação ampla

- Identificação formal do responsável, bases legais adequadas (incluindo informações que possam revelar saúde), tratamento de menores, retenção de dados/logs/backups e transferências internacionais: revisão jurídica e decisões do operador.
- Verificação de e-mail e recuperação por e-mail: não configuradas. O código é o mecanismo disponível; sem senha e sem código não se promete recuperação.
- Backup de produção: definir frequência, retenção, armazenamento protegido, responsáveis e teste periódico de restauração. O procedimento local validado não cria rotina automática de produção.
- Monitoramento contínuo, alertas e capacidade sob carga real: ainda não configurados/medidos. Rate limiter é em memória e reinicia com o serviço.
- Android e iPhone reais, acessibilidade com leitor de tela e usuários reais.
- Plano para falta de capacidade nos tiers gratuitos e comunicação de incidentes. Não prometer funcionamento 24/7 ou lembretes em horários críticos.

## Operação de backup

Use utilitários PostgreSQL oficiais compatíveis com a versão do banco. Configure BACKUP_DATABASE_URL com conexão direta apenas no ambiente seguro; PG_BIN pode indicar o diretório dos executáveis. Execute pnpm backup:db. O dump fica em backups/ (ignorado pelo Git), sem senha nos argumentos. Proteja esse diretório com permissões/ACL e criptografia de armazenamento; o arquivo não é criptografado pelo script. Nunca envie dumps para GitHub ou suporte.

Para exercitar restauração, configure BACKUP_DATABASE_URL exclusivamente para banco localhost/127.0.0.1 terminado em _restore_test e execute pnpm restore:db caminho-do-arquivo.dump. A base deve estar vazia. O utilitário recusa produção e não usa --clean. Confira contagens, esquema e registros. Retenção e automação de produção dependem de decisão operacional.

Os scripts shell antigos permanecem como legado e não são mais os comandos recomendados de package.json.

## Procedimento de incidente

1. Registrar horário, tela, passos e identificador de erro sem senha/código, tokens ou conteúdo pessoal desnecessário.
2. Executar node scripts/smoke-test.mjs https://lifetracker-ruddy.vercel.app e conferir Render/Vercel/Neon.
3. Comparar com o último deploy confirmado. Preservar dados; não executar reset, excluir migrations ou restaurar sobre produção para tentar resolver.
4. Comunicar o problema pelo canal público, sem prometer prazo não confirmado. Informar limitação temporária e atualização quando houver evidência.
5. Em suspeita de exposição de dados, restringir acesso ao necessário, preservar registros técnicos mínimos e avaliar as obrigações aplicáveis com orientação especializada. Não publicar dados dos usuários.
6. Após correção, repetir smoke e fluxo afetado e registrar causa, impacto e prevenção.

## Protocolo do primeiro beta humano

Convidar manualmente cinco adultos que aceitem participar, sem importar contatos nem enviar mensagens automaticamente. Preferir dados fictícios no primeiro teste. Não solicitar senha, gravação de tela ou dados de saúde/finanças.

Tarefas sem orientação verbal inicial:

1. Explicar com as próprias palavras o benefício e as limitações do beta na página pública.
2. Criar conta, percorrer ou pular a apresentação e adaptar uma sugestão de hábito.
3. Salvar, editar e marcar a conclusão. Distinguir tarefa, hábito e meta.
4. Encontrar suporte, informações de privacidade, exportação e código de recuperação.
5. Instalar a PWA e conferir reabertura, atualização e falta de conexão no próprio aparelho.

Anotar somente resultado por tarefa, duração aproximada, dificuldade relatada e aparelho/navegador, sem conteúdo privado. Meta proposta: 4/5 completarem o primeiro registro em cinco minutos sem ajuda. Em sete dias, perguntar sobre retorno em três dias diferentes e utilidade percebida. Esses números são critérios futuros, não resultados já obtidos. Corrigir bloqueios antes de ampliar o grupo.

## Referências

- ANPD: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte
- Limitações da hospedagem: páginas oficiais dos planos Render Free, Vercel Hobby e Neon Free; reconferir limites antes da expansão.

## Resultado final desta execução

- Preflight completo aprovado: typechecks, 47 testes Vitest, 2 testes Node, builds web/API, bundle budget e scanner.
- 28 verificações de integração de domínio e isolamento + 11 de recuperação executadas no PostgreSQL descartável.
- Nova migration aditiva (somente campo nullable de hash de recuperação) aplicada com sucesso no banco local e publicada via deploy do Render; os seis SQL anteriores foram preservados.
- Commit funcional f43a1c8cb8140ba95fc3ae017ea9c73e765b11fe: Vercel READY e Render Live observados.
- Sete verificações HTTPS adicionais com conta sintética: cadastro, geração, exportação sem código/hash, redefinição, sessão anterior revogada, reutilização rejeitada e novo login. Conta removida verificando o próprio id/e-mail antes da exclusão. Usuários existentes não foram alterados.
- Smoke público aprovado para frontend, health, ready, manifesto e SW. Ajuda pública confirmou banco acessível no navegador.
- Landing observada em desktop e largura efetiva 390 px (scrollWidth 375, sem overflow horizontal); login e recuperação observados nessa largura. Isso é emulação, não instalação em telefone físico. Override de viewport teve aplicação atrasada; somente a largura efetivamente observada foi considerada.
- Ajustes de contraste: ação principal clara 4,92:1; ação principal escura 5,95:1; cores semânticas claras de sucesso 5,33:1, aviso 5,35:1 e erro 5,17:1 contra branco. São amostras das cores base, não uma certificação completa de acessibilidade.
- Contêiner descartável e preview local encerrados. Preview local ficou inacessível ao navegador; revisão visual realizada no site publicado.
- Pendências externas permanecem abertas: revisão jurídica/identificação formal, decisões e automação de backup de produção, monitoramento contínuo, e-mail verificado, Android/iPhone físicos e teste de sete dias com pessoas reais.

Parecer: adequado para beta pequeno e acompanhado nos fluxos verificados. Não certificado para divulgação ampla nem operação crítica.
