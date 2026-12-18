# Padrão de README dos projetos

O padrão deve ajudar alguém a entender o produto, experimentar o resultado e avaliar a implementação. A estrutura é consistente; o texto deve ser específico de cada projeto.

## Ordem de leitura

1. **Nome, proposta e estado:** o que é e o que funciona hoje.
2. **Demonstração e imagem:** onde experimentar e o que esperar.
3. **Problema e funcionalidades:** utilidade antes da lista de ferramentas.
4. **Decisões técnicas:** como funciona e por que foi construído assim.
5. **Execução:** passos reproduzíveis e configuração necessária.
6. **Validação e limites:** evidências e lacunas.
7. **Contribuição e aprendizados:** sua participação e o apoio recebido.
8. **Autor e contato:** autoria, contato e condições de uso. Inclua próximos passos apenas quando fizer sentido.

## Identidade visual

- Um título principal, uma frase objetiva e links de demonstração no topo.
- Uma capa por projeto, preferencialmente horizontal em 16:9, com texto alternativo.
- Mockups podem ter o mesmo cenário e iluminação; a interface deve pertencer ao projeto apresentado.
- Até quatro badges discretos, apenas quando acrescentarem informação verificada.
- Tabelas para comparações e comandos; parágrafos curtos para contexto e decisões.
- Sem contadores decorativos, certificados inventados, notas de qualidade fictícias ou excesso de emojis.

## Ajustar à categoria

| Tipo de projeto | O que merece destaque                                                           |
| --------------- | ------------------------------------------------------------------------------- |
| Front-end       | Fluxos, responsividade, estados da interface e origem dos dados.                |
| Full Stack      | Contratos da API, autenticação, persistência e configuração local.              |
| Freelance       | Contexto da entrega e contribuição pessoal, preservando informações do cliente. |
| Estudo          | Referência original, objetivo de prática e mudanças realizadas.                 |
| Produto em beta | O que está disponível, restrições da demo e prioridades de evolução.            |

## Como aplicar

Copie [README_TEMPLATE.md](README_TEMPLATE.md) para o `README.md` do projeto. Preencha com evidências do código e da versão publicada. Remova instruções, placeholders e seções que não se aplicam antes de publicar.

Uma landing page não precisa de uma seção sobre banco de dados. Um projeto sem testes não deve listar `npm test` como se existisse. Uma demonstração com dados fictícios deve dizer isso claramente.

## Conferência antes de publicar

- Os links abrem o projeto correto e as imagens existem no repositório?
- Os comandos correspondem ao gerenciador de pacotes e aos scripts disponíveis?
- O ambiente necessário está documentado sem expor segredos?
- Recursos planejados estão separados dos que já funcionam?
- As afirmações sobre testes, desempenho e acessibilidade têm escopo verificável?
- A contribuição pessoal, as referências e o apoio de IA estão descritos com precisão?
- A licença foi conferida e os créditos de materiais de terceiros foram preservados?

O [README do portfólio](https://github.com/CauaRodolpho/Portifolio-Caua-Rodolpho) é o primeiro exemplo preenchido desse padrão.

## Como manter o padrão

Na abertura, inclua um único link principal para a aplicação. Em Demonstração, descreva uma tarefa curta e o resultado que a pessoa pode conferir. Use um link adicional quando levar direto a uma tela específica.

Deixe instruções de operação e contratos extensos em docs/ ou em seções recolhíveis. Registre o escopo dos testes e o que ainda depende de validação externa.

Próximos passos é uma seção opcional. Vincule um roadmap apenas quando houver um documento publicado. Em trabalhos de cliente, preserve a confidencialidade e indique até onde é seguro navegar.
