# Referência visual do login

Composição baseada nas duas referências fornecidas: fundo escuro com ondas violeta/azul, apresentação à esquerda e formulário translúcido à direita. Apenas e-mail, Google e GitHub aparecem; nenhuma opção Microsoft/Apple/Facebook/telefone foi adicionada.

O fundo usado pela página é [auth-waves-4k.jpg](../public/images/auth-waves-4k.jpg), exportado em **3840 × 2160**, JPEG qualidade 94 (aproximadamente 428 KiB). A ferramenta de imagem gerou uma versão de 1672 × 941; ela foi redimensionada com interpolação bicúbica para o arquivo 4K de entrega. Isso não significa detalhe nativo 4K. O original gerado foi preservado fora do repositório.

## Prompt usado na ferramenta de imagem integrada

> Edit target: the attached abstract SnorksLife login background. Improve and upscale this exact image to a 4K landscape wallpaper, target 3840 x 2160. Preserve its composition faithfully: near-black navy background, faint indigo atmospheric light in the top-right, one smooth violet glowing wave rising from the lower left to a crest at 65% width and 45% height, with a second very subtle blue wave below/right. Preserve the restrained darkness and smooth gradations. Remove compression and banding, improve clean high-resolution curve edges without adding detail. No text, logos, UI, cards, stars, particles, noise, people, objects, watermarks, or additional waves. Keep ample dark negative space above. Output background only, opaque, 16:9.

## Interface

- Campos de e-mail/senha e ação principal antes dos provedores sociais.
- Botões de Google/GitHub apenas com ícones, mantendo nomes acessíveis e tooltip.
- Recuperação visível; reenvio, método antigo e código em “Outras opções de acesso”.
- Sem controle “lembrar de mim” fictício; sessão segue as regras de autenticação existentes.
- Coluna de apresentação removida no celular; conteúdo pode crescer quando teclado/zoom ou mensagens exigirem espaço.
- Mantidos formulário, validação, estados de erro, confirmação, Firebase e GitHub. Corrigida a condição que desabilitava o cadastro com Firebase ativo quando o remetente antigo estava indisponível.

## Revisão do cadastro e composição

A apresentação agora segue a prévia aprovada: título em duas linhas, descrição curta e uma confirmação discreta em verde, sem os três balões. O cadastro mantém a largura compacta e os termos resumidos. O formulário pode rolar em alturas reduzidas, com teclado, zoom, erros extensos ou opções adicionais abertas; os campos não são cortados para esconder a barra.

Corrigido o envio de credenciais: quando Firebase está disponível, cadastro e entrada usam o SDK Firebase. Antes, o botão era habilitado pelo Firebase, mas o envio ainda chamava o serviço antigo. Não há tentativa automática no serviço antigo após falha do Firebase.

Testes automatizados cobrem roteamento do formulário, envio de confirmação pelo SDK simulado, ausência de sessão antes da confirmação, rejeição de e-mail não verificado e troca do token após confirmação. A entrega real na caixa postal e a abertura do link precisam de teste com uma conta controlada pelo usuário; os testes com SDK simulado não provam entrega do e-mail.

Build e tipos validados localmente. A referência e a imagem gerada foram inspecionadas; não houve validação visual interativa da página em todos os navegadores nesta rodada.
