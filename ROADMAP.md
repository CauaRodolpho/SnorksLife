# Roadmap — SnorksLife

**Base:** revisão exploratória de 14/12/2026 e leitura do código atual. **Estado:** parcialmente implementado; aceite integral ainda depende de homologação.

[Aplicação na Vercel](https://lifetracker-ruddy.vercel.app/) · [README](README.md) · [Padrão de documentação](docs/README_GUIDE.md) · [Revisão de origem](https://github.com/CauaRodolpho/Portifolio-Caua-Rodolpho/blob/main/docs/REVIEW-2026-12-14.md)

Consolidar confirmação por link e testar a jornada real antes de aumentar o escopo do produto.

## Prioridades e aceite

### S01 · P1 — Homologação real do cadastro e acesso

- [ ] Implementação e validação pendentes.
- **Como implementar:** Percorrer criar conta → receber link → confirmar → abrir painel, além de Google, GitHub, logout, sessão expirada e senha incorreta; distinguir conta existente de confirmação pendente.
- **Aceite:** Registrar resultado por método, ambiente e data; usuário sem confirmação não ganha sessão; troca de navegador tem orientação clara.
- **Dependências:** Conta de teste e acesso à caixa postal pelo usuário; não enviar senha no chat.

### S02 · P1 — Etapa de confirmação em destaque

- [ ] Implementação e validação pendentes.
- **Como implementar:** Revisar `AuthPage.tsx` e `firebase-auth.ts`: após cadastro, mostrar uma etapa própria com email, instrução clara, próximo passo, reenvio com espera e opção de corrigir o endereço.
- **Aceite:** Não depender de uma mensagem pequena; envio falho não é apresentado como enviado; retry não cria outra conta.
- **Dependências:** Continuar com link do Firebase. Cadastro por código de seis dígitos foi cancelado pelo usuário e não integra este roadmap.

### S03 · P2 — Recuperação e contas antigas

- [ ] Implementação e validação pendentes.
- **Como implementar:** Separar recuperação Firebase do mecanismo legado; testar link expirado/usado, conta antiga e entrada após mudança de senha.
- **Aceite:** Método correto é explicado; falha de acesso não é contornada silenciosamente por outro método.
- **Dependências:** Conta sintética para recuperação; envio real acompanhado pelo usuário.

### S04 · P2 — Demo e entrada do produto alinhadas

- [ ] Implementação e validação pendentes.
- **Como implementar:** Diferenciar “Explorar demonstração” e “Abrir aplicativo” no site/portfólio; avaliar como mostrar mais valor sem acessar dados reais.
- **Aceite:** A demo informa seus limites e o visitante encontra a versão completa sem confundir ambiente fictício com conta real.
- **Dependências:** Definir quais módulos são adequados à demo.

### S05 · P1 — Operação e isolamento

- [ ] Implementação e validação pendentes.
- **Como implementar:** Reexecutar cenários de acesso cruzado, exportação, exclusão e recuperação em ambiente descartável; ensaiar backup/restauração e monitoramento antes de ampliar o beta.
- **Aceite:** Cada conta acessa só seus registros; restore de teste comprovado; limites operacionais documentados.
- **Dependências:** Ambiente de homologação separado e decisão sobre backup/alertas; não apagar produção nos testes.

### S06 · P2 — Mobile e conclusão do beta

- [ ] Implementação e validação pendentes.
- **Como implementar:** Testar login, confirmação, tarefas e módulos principais com teclado virtual, zoom e retomada de sessão; atualizar README e evidências reais.
- **Aceite:** Sem campo cortado ou ação inacessível; nenhum teste simulado é anunciado como entrega real de e-mail.
- **Dependências:** Dispositivo físico; revisão do beta com pessoas reais.

## Como vamos implementar

1. Reproduzir o problema na versão publicada e registrar entrada, resultado atual e resultado esperado.
2. Abrir uma branch curta por grupo de mudanças, por exemplo `fix/ID-descricao`, a partir da main atual. Evitar misturar várias aplicações em uma correção.
3. Alterar a fonte da regra antes de ajustar só o texto visual; incluir teste de regressão quando houver cálculo, permissão, contrato ou persistência.
4. Executar os comandos existentes do projeto e o cenário manual da tarefa; usar dados sintéticos e ambiente separado para operações persistentes.
5. Revisar o diff, publicar preview quando disponível e validar o fluxo. Após integração, aguardar deploy e executar smoke no endereço publicado.
6. Atualizar este roadmap e o README com evidência: commit/PR, comandos/resultados, ambiente e data. Manter pendente o que depende de operação externa ou teste real.

### Critério comum de conclusão

Uma tarefa só fica concluída com comportamento aceito, verificação correspondente e documentação atualizada. Build verde sozinho não comprova integração, entrega de e-mail, segurança ou acessibilidade.

Matriz de interface planejada: 320, 390, 768, 1024 e 1440 pixels; teclado, foco, zoom, temas existentes e movimento reduzido. Testar também teclado virtual/toque em dispositivo físico. Não registrar essa matriz como aprovada antes de executá-la.

## Sequência

- **Etapa 1:** regras e consistência — tarefas P1 e dependências que impedem resultado correto.
- **Etapa 2:** experiência e resiliência — tarefas P2 de fluxo, conteúdo e falhas externas.
- **Etapa 3:** homologação — testes completos, acessibilidade, mobile físico e evidências.

Não há prazo fechado nem tarefas de aplicativo concluídas por esta atualização documental. A estimativa deve ser feita após reproduzir o cenário e conferir dependências.

## Comandos de validação

`pnpm preflight`; integração apenas no PostgreSQL local descartável aceito pelos scripts. Homologação real de e-mail/OAuth precisa de conta de teste controlada pelo usuário.

Os comandos foram conferidos nos manifests. Esta rodada documental não executou novamente builds e suítes de todas as aplicações.

## Execução de 14/12/2026

Etapa própria de confirmação por link com endereço, instruções, cooldown, reenvio e conferência; sessão concluída em outra aba verificada; troca de rotas limpa formulário; demo indica Abrir aplicativo.

150 testes do servidor +5 operacionais; typecheck frontend/backend e builds passaram com configuração sintética local.

Envio real, Google/GitHub e recuperação exigem conta e caixa postal acompanhadas. Backup/restore bloqueado por Docker daemon desligado; nenhuma base real foi apagada. Código de seis dígitos NÃO foi implementado.

Os itens sem aceite integral permanecem abertos. Evidências em `docs/IMPLEMENTATION-2026-12-14.md`.
