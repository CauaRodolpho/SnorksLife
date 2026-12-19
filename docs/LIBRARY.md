# SnorksLife Library

Biblioteca pessoal com pesquisa remota Gutendex, estante inicialmente vazia, favoritos, progresso manual e notas editáveis. O banco guarda apenas metadados e registros pessoais; não guarda arquivos de livros.

A pesquisa é explícita, paginada, com timeout, e usa apenas o catálogo fixo do Gutendex. As obras filtradas são marcadas como sem copyright nos EUA pela fonte; isso não garante domínio público no Brasil. A leitura abre a página oficial do Project Gutenberg em outra aba; a disponibilidade por formato varia. Não há redistribuição de livros, leitor EPUB/PDF embutido, áudio ou sincronização de página nesta etapa. Para uso contínuo, avalie hospedar Gutendex conforme a recomendação do projeto.

Migração aditiva, exportação JSON e exclusão em cascata. Não há carga inicial. A API requer sessão verificada, valida alterações e restringe as operações à conta. Valide pesquisa, salvar, edição, exclusão, isolamento e indisponibilidade externa em ambiente de teste.

## Exploração e leitura interna

A biblioteca abre com clássicos brasileiros selecionados, pesquisa opcional, idioma e categoria, capas tipográficas ilustrativas originais (não são as capas oficiais das edições). O leitor de texto simples aceita cinco IDs revisados: 55752, 54829, 53101, 55682, 67740 (Machado de Assis e José de Alencar, originais em português). Busca sob demanda por espelho público de arquivos, com timeout, limite de 2 MB, cache em memória e URLs fixas, sem HTML remoto nem armazenamento integral em banco. Dom Casmurro tem uma cópia de contingência no repositório público Insper/cd19. O link canônico para a fonte permanece disponível se o espelho falhar. O progresso é salvo explicitamente para livros na estante. As demais obras são abertas na fonte original. Referências: https://www.gutenberg.org/policy/linking.html; https://www.gutenberg.org/help/mirroring.html; https://www.gutenberg.org/ebooks/55752; https://www.gutenberg.org/ebooks/54829; https://www.gutenberg.org/ebooks/53101; https://www.gutenberg.org/ebooks/55682; https://www.gutenberg.org/ebooks/67740. Não há leitor EPUB/PDF, arquivos de livros no repositório ou capas oficiais hospedadas.
