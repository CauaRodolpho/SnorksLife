# SnorksLife — análise e evolução da marca

Pesquisa pública em 03/12/2026. Comparação de páginas oficiais e descrição de loja; não foram instalados APKs nem criadas contas nos concorrentes. Funcionalidades anunciadas não foram certificadas por teste prático. Nenhum código, marca, texto promocional ou tela foi copiado.

## Produtos analisados

| Fonte | Pontos observados | Decisão para nosso produto |
|---|---|---|
| [NovaByteStudio — Google Play](https://play.google.com/store/apps/details?id=com.lifetracker.beta) | Anuncia rotinas, acompanhamento diário, treino, alimentação, finanças e modelos editáveis. | Facilitar a execução diária e a edição de exemplos; manter registros reais e decisões explícitas. |
| [mylifetracker.online](https://mylifetracker.online/) | Apresenta benefícios por área, assistente e análises periódicas, com versões e planos comerciais. | Reforçar revisão semanal e próximos passos. Não adotar notas artificiais, promessas de ganho ou planos pagos nesta fase. |
| [lifetracker.one](https://lifetracker.one/) | Anuncia modelos, personalização, filtros, operação local e exportação, com sincronização opcional. | Permitir valores próprios e baixar resumos em formato aberto. Não prometer offline completo ou criptografia ponta a ponta que nossa arquitetura não oferece. |

## Entrega escolhida

1. Rotina de hoje na tela inicial: até oito hábitos ativos do painel, conclusão e desfazer explícitos, estado de salvamento e erro. Hábitos de dias úteis são ocultados no fim de semana; frequência semanal continua sob escolha do usuário. Não representa uma rotina ordenada configurável nem um calendário completo.
2. Revisão de períodos de sete dias nos Relatórios, escolhidos dentre os seis intervalos já fornecidos pela API. Contagem de registros reais, resultado financeiro e download TXT local. Datas sem conversão indevida de dia por UTC. O painel não julga a vida nem prescreve mudanças.
3. Água em quantidade personalizada, além dos atalhos: inteiro de 1 a 10.000 ml, conforme o validador existente. O app registra consumo informado e não recomenda um volume universal.
4. Rebranding visível e PWA para SnorksLife, com histórico de nome preservado.

## Nome e compatibilidade

SnorksLife foi escolhido pelo responsável pelo projeto em 03/12/2026, substituindo Ritunexo. A pesquisa anterior sem resultados referia-se exclusivamente a Ritunexo e não se aplica a SnorksLife. A disponibilidade de SnorksLife não foi confirmada; a verificação de usos anteriores, marcas semelhantes e INPI permanece pendente. Não foi criada identidade visual baseada em personagens de terceiros.

O nome foi alterado nas telas, instruções, suporte, título HTML, manifesto, notificações e textos de ajuda. Conta, cookies, chaves de preferências, eventos internos, id/scope/start_url da PWA e URL de hospedagem são preservados para manter compatibilidade. O repositório e a infraestrutura ainda podem conter identificadores lifetracker. Não houve compra de domínio ou registro de marca.

## Diferenciais a validar com usuários

- Português claro, exemplos editáveis e apresentação guiada.
- Ajuda e consultas simples sem dependência obrigatória de IA externa.
- Ações propostas pelo assistente com confirmação antes de gravar.
- Privacidade e limites operacionais explicados, exportação e exclusão acessíveis.

São escolhas de produto, não alegações de exclusividade. A utilidade e a preferência do público ainda precisam de avaliação humana.

## Próximos candidatos, sem implementação nesta entrega

Rotinas ordenadas e personalizadas, catálogo de refeições reutilizáveis e visão mensal de conclusões podem ser avaliados depois do primeiro beta. Operação offline com dados pessoais exige desenho de sincronização, conflitos e segurança; widgets nativos dependem de plataforma. Evitar novos módulos sensíveis de saúde, gamificação punitiva e chamadas de IA com custo não controlado.

## Validação

Preflight aprovado: tipos do frontend e da API, 47 testes Vitest, 2 testes de smoke, builds, orçamento de bundle e scanner de segredos. Após adicionar a checagem de compatibilidade entre nomes, 48 testes Vitest passaram. A publicação e revisão visual são verificadas separadamente. A marca não deve ser apresentada como registrada até concluir a análise específica.

Publicação 494c8f9: frontend Vercel READY. Smoke HTTPS passou em frontend, health, ready/banco, manifesto e service worker após a inicialização do Render. Sessão existente preservada e rotina de hoje confirmadas no navegador. Primeira tentativa de smoke expirou durante a atualização da API; repetição aprovada. Render confirmou Deploy succeeded|Live. Relatórios e hidratação personalizada foram conferidos visualmente no desktop. A emulação móvel não aplicou a largura solicitada nesta sessão; validação em celular físico permanece pendente.
