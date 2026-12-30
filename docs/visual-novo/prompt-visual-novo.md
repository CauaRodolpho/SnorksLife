# Visual novo do SnorksLife

Você vai aplicar o visual novo no SnorksLife (repositório `Lifetracker`: React 19, TypeScript, Vite, Tailwind 4, Zustand; API em Express e Prisma na pasta `server`). As telas de referência estão em `docs/visual-novo/imagens/`. Abra todas antes de escrever código. Se a pasta não existir, pare e me peça as imagens.

As imagens mandam na composição, no espaçamento e na hierarquia. Os textos e números delas são exemplos: no app, tudo vem dos dados reais da conta.

## Como trabalhar

1. Leia `README.md`, `docs/DESIGN-SYSTEM.md` e os arquivos citados na etapa atual.
2. Crie uma branch nova. Não faça push, deploy nem migração de banco sem eu pedir.
3. Faça uma etapa por vez. No fim de cada uma, rode as verificações, tire prints em 1440 px e 390 px, compare com a imagem de referência e me mostre. Só siga quando eu aprovar.
4. Não apague função nenhuma. Tudo o que existe hoje continua acessível, mesmo que mude de lugar.
5. Não invente dado. Se a tela pede algo que a API não entrega, siga o que está escrito na etapa ou me pergunte.
6. Não mexa em autenticação, sessão, privacidade nem nas regras de recompensa.

## A ideia

O logo do SnorksLife é uma linha de pulso. Essa linha vira o dia da pessoa: o que já foi feito aparece aceso, o que falta aparece apagado e uma marca mostra a hora de agora. É o elemento principal do produto e aparece na tela Hoje e na página inicial. Não repita a linha como enfeite nas outras telas.

O painel atual mostra os mesmos números várias vezes em cartões iguais e, no celular, ocupa cerca de 7 telas. O novo responde a uma pergunta: o que eu faço agora?

## Cor

O teste `pnpm test:design` só aceita cor literal em `src/styles/palette.css`. Troque os valores lá e use os tokens nos componentes.

Tema claro:

| Papel | Cor | Onde usar |
| --- | --- | --- |
| Principal | `#cc3d2a` | botão principal, item em foco |
| Principal, texto | `#ab2f1f` | menu ativo, link, "Iniciar" |
| Principal, fundo suave | `#fcebe7` | fundo do menu ativo |
| Pulso aceso | `#ff8069` | linha do dia, só sobre a tinta |
| Pulso apagado | `#8a6f77` | parte da linha que ainda falta |
| Tinta | `#23151a` | texto, painel escuro, gráficos |
| Texto secundário | `#6b6064` | legendas e apoio |
| Fundo | `#f8f6f6` | página |
| Superfície | `#ffffff` | painéis |
| Borda | `#e8e3e4` | divisórias |
| Feito | `#137a55` | hábito feito, valor que entrou |
| Feito, fundo suave | `#dff1e9` | recompensa |
| Perigo | `#7a1733` | excluir e erro, sempre com ícone e texto |

Tema escuro: fundo `#160e11`, superfície `#21161a`, superfície suave `#2c1e23`, borda `#3d2c32`, texto `#f6eff1`, texto secundário `#b9a8ad`, principal `#ff8069` com texto `#23151a` em cima, principal suave `#43211d`, feito `#42c895`, perigo `#ff9db5`.

Se eu escolher outro tom, troque só estes quatro valores (principal, texto, fundo suave, pulso aceso):

- Cereja: `#c4284d`, `#a51e3f`, `#fbe9ee`, `#ff7f9b`
- Terracota: `#b0502f`, `#914023`, `#f8ece6`, `#f09a75`

Regras de cor:

- Vermelho é para agir e para marcar o agora. Ele não significa erro nem gasto.
- Gasto usa a cor da tinta com sinal de menos. Só o valor que entrou fica verde.
- Hábito feito é verde. Gráficos e barras de progresso usam a tinta. No gráfico de categorias, use tinta, principal, pulso aceso, `#f4b9ad` e `#bbb1b3`, sempre com nome e valor escritos ao lado.
- Remova de `src/styles/soft-glass.css` os degradês pastel, o brilho e a cor diferente por módulo (`.soft-module-page[data-tone]` troca `--primary`; isso precisa sair, senão o vermelho some em Finanças, Treinos e outras).

## Tipografia e forma

- Fonte Onest, instalada pelo pacote `@fontsource-variable/onest` e servida pelo próprio app (a política de segurança do site não permite fonte de fora). Números com `font-variant-numeric: tabular-nums`.
- Título de página: 32 px no computador, 25 a 27 px no celular, peso 650. Texto: 15 px. Apoio: 13 px. Valor principal de Finanças: 46 px e 42 px.
- Botões com raio de 10 px, painéis com 16 px. Borda de 1 px, sem sombra.
- **Sem cartão.** Conteúdo fica direto no fundo. O que separa um assunto do outro é espaço, tamanho de letra e uma linha fina. Painel fechado só existe em quatro casos: a linha do dia, o descanso do treino, janelas (diálogos) e campos de formulário.
- Proibido: fileira de cartões de número no topo da página, cartão dentro de cartão, ícone dentro de quadradinho, etiqueta em maiúsculas acima do título, caixa "Como usar" fixa em toda página (vira um item de Ajuda).
- Cada tela tem um elemento principal, bem maior que o resto. Um número só aparece uma vez por tela.
- Formulário de criar não fica aberto na página. Ele abre pelo botão do topo.
- Área de toque de pelo menos 44 px no celular, mesmo quando o desenho do botão for menor.

## Etapa 1: base e menu

Arquivos: `src/styles/*`, `src/components/ui/*`, `src/constants/navigation.ts`, `src/components/layout/Sidebar.tsx`, `Header.tsx`, `MobileNavigation.tsx`, `src/layouts/AppLayout.tsx`.

- Aplique cores, fonte e formas nos componentes de base.
- Menu do computador: Hoje, Agenda, Tarefas, Hábitos e metas, Finanças, Treinos, Alimentação, Biblioteca. Embaixo: Relatórios, Assistente, Ajustes e o perfil.
- Menu do celular: Hoje, Agenda, botão de adicionar, Finanças, Mais. O botão de adicionar abre as opções tarefa, gasto ou receita, hábito, treino e refeição, usando os formulários que já existem.
- As rotas atuais continuam valendo. O que saiu do menu vira aba dentro da área:

| Área | Abas |
| --- | --- |
| Tarefas | `/tasks`, `/productivity` |
| Hábitos e metas | `/habits`, `/goals`, recompensas |
| Finanças | `/finance`, `/finance-planning` |
| Treinos | `/workouts`, `/fitness-plans` |
| Relatórios | `/analytics`, `/insights` |
| Ajustes | `/settings`, `/automations`, `/integrations`, `/notifications`, `/guide` |

- A aba de recompensas mostra o `ActivityRulesPanel`, que hoje fica em `/automations`. "Metas de economia" abre a parte de metas de reserva de `/finance-planning`.
- Busca, tema, notificações e sair continuam acessíveis. No celular, sair e tema vão para Mais.
- Corrija "Mais", que hoje aparece maior que os outros itens da barra.

## Etapa 2: tela Hoje (`/dashboard`)

Referência: `03-hoje.png` e `17-antes-e-depois-celular.png`. Arquivos: `src/pages/DashboardPage.tsx`, `src/features/dashboard/*`, `server/src/controllers/dashboard.controller.ts`.

- Título: "Faltam N coisas para fechar o dia, {nome}". Trate singular e zero ("Dia fechado, {nome}"). Conte tarefas de hoje, eventos que ainda não acabaram, hábitos pendentes e o treino programado, se ainda não foi feito.
- Linha do dia: componente próprio em SVG. Entram na parte acesa os hábitos feitos, as tarefas concluídas, os eventos passados, os treinos e os lançamentos de hoje, no horário de cada um. Na parte apagada entram tarefas com hora e eventos que faltam.
  - O horário vem do fuso da pessoa. A marca de agora anda a cada minuto.
  - Se dois itens ficarem perto demais, junte em um pico só com a contagem.
  - Dia vazio mostra a linha reta e um convite para registrar a primeira coisa.
  - No celular a linha aparece sem os textos embaixo.
  - Leitor de tela recebe a mesma informação em uma lista.
- A API do painel hoje devolve só tarefas pendentes e não diz a hora em que o hábito foi feito. Acrescente em `today` um campo novo, `timeline`, com `id`, `type`, `title`, `at` e `done`, sempre filtrado pelo usuário da sessão e pelo intervalo `from`/`to`. Não mude nem remova campos existentes e não altere o banco. Escreva teste para isso.
- Próxima coisa: a primeira tarefa ou evento com hora, em destaque. Tarefa tem o botão "Concluir" (`updateTaskStatus`). Evento não tem botão de concluir, porque o app não guarda esse estado.
- Tarefa atrasada vem antes de tudo, com o texto "atrasada desde ...".
- Depois, o resto do dia em lista. Hábito é marcado ali mesmo (`toggleHabit`). Treino programado tem "Iniciar".
- Treino: a ficha só guarda o dia da semana. Mostre em "Sem hora marcada" e fora da linha. A hora 20:00 da imagem é só exemplo.
- Coluna da direita: o mês em dinheiro (entrou, gastou, sobrou) e os hábitos nos últimos 7 dias. No celular, ela vem depois da lista.
- O dinheiro é do mês atual. O campo `finance30` cobre 30 dias corridos, então calcule o mês pelos lançamentos.
- Resumo inteligente, foco recomendado e atividade recente saem daqui e ficam em Relatórios. "Comece por aqui" aparece só para conta sem registros.
- Corrija o texto que aparece como "5 Item(Ns) Pedindo Sua Atenção".

## Etapa 3: Finanças (`/finance`)

Referência: `07-financas.png` e `18-celular.png`. Arquivo: `src/pages/FinancePage.tsx` e `src/features/finance/*`.

- Saldo grande, com a diferença desde o começo do mês, e troca de mês.
- Gráfico em degraus do saldo dia a dia, calculado pelos lançamentos. Some em centavos para não errar arredondamento. O mês atual para no dia de hoje.
- "Para onde foi": gastos do mês por categoria. Mostre as cinco maiores e junte o resto em "Outras". Lançamento sem categoria entra como "Sem categoria".
- Lançamentos agrupados por dia, com filtro, busca, editar e excluir como hoje. No computador, editar e excluir aparecem ao passar o mouse ou ao focar pelo teclado; no celular, ao tocar no lançamento.
- "Quanto sobrou por mês" usa `summary.monthly`. Mês negativo precisa aparecer abaixo da linha zero.
- O botão se chama "Registrar" e aceita gasto e receita.

## Etapa 4: Hábitos e metas (`/habits`, `/goals`)

Referência: `06-habitos.png`, `09-metas.png` e `18-celular.png`.

- Cada hábito em uma linha com os últimos 30 dias, a sequência e o botão "Marcar". Os dias vêm de `completions`, que a API já entrega.
- Em hábito de dias úteis, sábado e domingo ficam neutros, sem contar como falha. Em hábito semanal, mostre o progresso da semana (`thisWeekCount` de `targetPerWeek`).
- Desmarcar o dia de hoje continua possível. Editar e excluir continuam no hábito.
- No celular, os 30 dias viram duas fileiras de 15.
- Metas: porcentagem grande, título, descrição, barra e prazo, uma embaixo da outra. "Atualizar" abre o controle de progresso; pausar, concluir, editar e excluir ficam no menu da meta. A descrição vem do campo que já existe.
- Recompensa em andamento e metas aparecem embaixo, com os dados reais. Sem regra criada, mostre um convite para criar.

## Etapa 5: Treino (`/workouts`)

Referência: `11-treinos.png` e o terceiro celular de `18-celular.png`. Arquivos: `src/pages/WorkoutsPage.tsx`, `src/pages/FitnessPlansPage.tsx`, `src/features/workouts/*`.

- A entrada mostra a semana em uma linha, a ficha de hoje com os desenhos dos exercícios e um botão "Começar treino". Dia sem ficha mostra o próximo treino.
- Exercício sem desenho mostra só nome e séries, sem figura genérica no lugar.
- "Carga" usa o histórico real do exercício. Com menos de dois registros, o gráfico não aparece.

- Durante o treino, a tela mostra um exercício por vez: desenho, série atual, peso, repetições e descanso.
- Aproveite `ExerciseVisual`, `RestTimer`, o rascunho salvo e a sequência que já existem. Fechar e voltar não pode perder nada.
- Mostre o último peso e repetições daquele exercício, quando houver histórico.
- Mantenha os créditos das ilustrações (Everkinetic e Bryl Lim, CC BY-SA 4.0) e não edite os desenhos.

## Etapa 6: Tarefas, Agenda e Alimentação

Referências: `04-tarefas.png`, `05-agenda.png`, `10-alimentacao.png` e `19-celular.png`.

- Tarefas: agrupe por Atrasada, Hoje, Depois, Sem prazo e Concluídas (fechada). O círculo conclui. Iniciar, editar e excluir ficam no menu da linha, que também abre pelo teclado. Prioridade só aparece escrita quando é alta.
- Foco: a sessão aberta (`/productivity`) aparece ao lado da lista com o tempo que falta. Sem sessão, mostre "Começar foco". A aba Foco tem o histórico.
- Agenda: visões Dia, Semana e Mês. A semana é nova e usa os mesmos dados do calendário. Evento é bloco cheio, tarefa é contorno, treino fica em "dia todo" porque a ficha não guarda hora. No celular a visão inicial é Dia. Itens no mesmo horário dividem a largura.
- Alimentação: calorias de hoje em destaque, macros em barras finas, refeições em linha do tempo e água em uma garrafa que enche. A garrafa para em 100%, mas o número continua. Sem meta definida, mostre só o consumido e um convite para definir. "Calorias na semana" sai das refeições registradas.

## Etapa 7: Biblioteca e Planejamento financeiro

Referências: `12-biblioteca.png`, `08-planejamento.png`.

- Biblioteca: o livro aberto por último ocupa o topo, com a capa grande. A estante mostra as capas em uma prateleira. "Leitura conectada" vira o botão "Registrar páginas". Busca e catálogo ficam em Explorar, e os áudios em Ouvir. Mantenha créditos e fontes.
- Planejamento: "Ainda pode gastar" é a soma dos limites menos o gasto nessas categorias. Limite estourado usa o principal e a palavra "passou". Contas que se repetem ficam em uma linha do mês, com o dia de cada uma. No celular essa linha vira lista por dia.

## Etapa 8: Relatórios, Assistente e Ajustes

Referências: `13-relatorios.png`, `14-assistente.png`, `15-ajustes.png`.

- Relatórios: abre com uma frase montada com os dados reais. Se faltar algum dado, a frase omite aquela parte. Depois vêm os registros por semana e "O que mudou", que usa as sugestões que já existem.
- Assistente: conversa no centro, sem moldura. No máximo três sugestões de pergunta. A ação proposta aparece com "Criar" e "Mudar", e nada é gravado sem confirmação, como hoje. "Ver quais" abre os registros usados na conta.
- Ajustes: menu à esquerda e uma seção por vez. Automações e recompensas são escritas como frase, com a chave ao lado. Excluir conta continua em Conta e senha, com a mesma confirmação.

## Etapa 9: página inicial, entrada, boas-vindas e restante

Referências: `01-hero.jpg`, `02-pagina-inicial.jpg`, `16-entrar.jpg` e `20-boas-vindas.png`. Imagens prontas em `docs/visual-novo/arte/`: `hero`, `manha`, `dinheiro` e `treino`.

- As quatro artes foram feitas para o SnorksLife. Use exatamente esses arquivos, não gere outras. Converta para AVIF e WebP em 2 larguras, carregue a da hero com prioridade e as outras só quando chegarem perto.
- Os títulos são texto da página, nunca parte da imagem. No celular, o texto vem em cima e a arte embaixo, recortada no celular e na linha vermelha.
- Troque o fundo roxo de ondas (`public/images/auth-waves-4k.jpg`) pela arte `manha`. No celular, a entrada mostra só o formulário.
- Página inicial: hero, tela Hoje de verdade, recompensa, livros e treino, fechamento com o rodapé dentro da cena. Mantenha os avisos de beta gratuito, uso com internet e os links de privacidade, condições e ajuda.
- Boas-vindas: lista de áreas para marcar, sem cartões. Use as sete áreas que o app já grava (`LifeArea`).
- A demonstração usa a tela Hoje nova com dados fictícios, sem chamar a API. Hoje o saldo dela quebra em duas linhas no computador ("R$ 2.000,0" e "0"); corrija.
- Perfil, notificações, vínculos, ajuda e páginas legais seguem as mesmas regras: sem cartões, listas com divisória, um elemento principal.
- Atualize `theme-color` em `index.html` e `public/offline.html`, as cores do `manifest.webmanifest`, os ícones do app e o número de `CACHE_NAME` em `public/sw.js`, para quem já instalou receber o visual novo.
- Atualize `docs/DESIGN-SYSTEM.md` com as cores, a fonte e as regras deste documento.

## Verificações de cada etapa

- `corepack pnpm check`, `corepack pnpm build`, `corepack pnpm test:design` e `corepack pnpm bundle:check` passam. Se algo já falhava antes, me mostre a prova.
- Larguras de 320, 390, 768, 1024 e 1440 px, sem rolagem lateral e sem texto cortado.
- Tema claro e escuro, com contraste de pelo menos 4,5:1 nos textos.
- Tudo funciona pelo teclado, com foco visível. Movimento reduzido é respeitado.
- Estados de carregando, vazio, erro, nome longo e valor alto (R$ 1.234.567,89).
- Teste com dados fictícios. Não use minha conta nem o banco de produção.

Comece agora pela etapa 1. Antes de editar, me diga em poucas linhas o que vai mudar e quais arquivos vai tocar.
