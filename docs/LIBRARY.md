# Biblioteca SnorksLife

A biblioteca possui Explorar, Estante, Ouvir e Progresso. A estante começa vazia; não há dados de leitura fictícios.

- Gutendex: pesquisa paginada, filtros de idioma e assunto, catálogo remoto; links oficiais do Project Gutenberg.
- Open Library: metadados complementares sob demanda, sem enviar dados da conta.
- Project Gutenberg: 20 edições revisadas em português para leitura interna em EPUB.js ou texto. O servidor baixa o conteúdo sob demanda de fontes fixas; não armazena arquivos no banco.
- LibriVox: 3 gravações em português, capítulos MP3 transmitidos pelo Internet Archive.
- PDF.js e EPUB.js: arquivos pessoais abertos localmente no navegador, sem upload; limite de 20 MB para PDF, 15 MB para EPUB. Arquivos protegidos não são suportados.
- Progresso, posição, tempo visível de leitura, com salvamento periódico e ao fechar pelo leitor, notas e favoritos persistem na conta para obras da estante. Arquivos locais não sincronizam; audiolivros sincronizam capítulo e posição quando pausados, salvos ou periodicamente durante a reprodução.
- Disponibilidade depende das fontes externas. Os demais itens do catálogo abrem na fonte oficial. A classificação de copyright do Gutenberg refere-se aos EUA; verifique direitos no país de uso.

## Banco e segurança

Migração aditiva `20261218223000_library_reading` mantém registros existentes e inicializa tempo em zero. A API exige autenticação, valida o corpo, limita o tamanho das respostas externas, restringe EPUB/áudio a identificadores revisados e isola os registros por usuário. EPUB com execução de scripts desabilitada e preflight do ZIP; PDF em canvas local. A exportação de privacidade inclui os novos campos.

## Validação

Execute `pnpm typecheck`, `pnpm build`, testes do servidor e integração em banco descartável. Confira pesquisa, abertura de EPUB, paginação, salvar e retomar, PDF local, streaming, indisponibilidade das fontes e isolamento entre contas.

As novas capas são cópias da fonte Gutenberg, não arquivos dos livros. Fechar abruptamente o navegador pode perder alterações posteriores ao último salvamento. Arquivos pessoais continuam locais, e títulos fora da seleção revisada continuam na fonte externa.

Coleções pessoais podem ser definidas nas notas e filtradas na estante.
