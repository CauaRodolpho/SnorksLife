# Revisão de segurança — SnorksLife

Data: 12/12/2026. Escopo: leitura do código, testes locais com mocks, builds e consulta de dependências. Não é um pentest completo nem uma certificação. Nenhum ataque foi executado contra a produção ou provedores externos. Contas e dados não foram alterados.

## Prioridades pelo risco para este produto

Esta ordem é uma avaliação do SnorksLife, não uma estatística sobre todos os atacantes.

| Prioridade | O que um atacante buscaria | Defesa necessária | Situação |
| --- | --- | --- | --- |
| P0 | Ler/alterar registros de outra conta trocando um ID | Autorização por usuário em todas as operações | Filtros encontrados nas tarefas e integrações revisadas; adicionados testes negativos de alteração e exclusão de tarefas. Cobertura completa com banco e dois usuários ainda necessária. |
| P0 | Tomar conta via login, recuperação ou vinculação OAuth | E-mail verificado no provedor, state, PKCE, nonce, sem vínculo automático por e-mail, limites e recuperação de uso único | Fluxo OAuth implementado na branch; testes de protocolo com mocks passam. Credenciais e homologação real pendentes. |
| P0 | Reutilizar cookies roubados | Cookies HTTP-only/Secure, expiração e revogação no servidor | Epoch global e versão da senha implementados. Logout atual só apaga cookie: um token copiado continua válido até expirar ou ser revogado globalmente/pela senha. Prioridade seguinte: sessões individuais persistidas e revogáveis. |
| P0 | Usar segredos ou acesso ao banco expostos | Segredos só na API, permissões mínimas, rotação e revisão de histórico/infra | Scanner local passou; não equivale a varredura completa do histórico ou das configurações da hospedagem. |
| P1 | Descobrir e-mails e testar senhas em massa | Respostas genéricas e comparação bcrypt também para e-mail ausente; limites por IP e conta | Comparação de custo equivalente adicionada. Cadastro ainda informa e-mail em uso. Limite é local por IP; Redis/WAF e limite distribuído por conta continuam pendentes. |
| P1 | Sobrecarga por requisições/custo de IA | Limites de corpo, taxa, memória e orçamento por conta | Corpo já limitado; armazenamento do rate limiter agora limitado durante inserção e separado por middleware. Quotas distribuídas e alarmes de custo pendentes. |
| P1 | XSS, CSRF ou injeção | Escape de saída, CSP, validação, origem de escrita, consultas parametrizadas | Proteções existentes observadas; não houve auditoria integral de todos os sinks e endpoints. Não foi encontrada chamada SQL Unsafe no recorte pesquisado. |
| P1 | Explorar pacote vulnerável | Auditoria de dependências e atualização contínua | `pnpm audit --prod` retornou zero avisos na consulta; CI passa a bloquear severidade alta/crítica. Isso não exclui vulnerabilidades desconhecidas. |
| P2 | Apagar dados ou ocultar abuso | Backups com restauração testada, alertas e logs sem segredos | Scripts de testes de operação existentes passaram. Restauração real e alarmes de produção não foram verificados nesta revisão. |

## Correções desta rodada

- Login não ignora bcrypt quando o e-mail é inexistente, reduzindo o sinal de tempo para enumeração. Não garante tempos idênticos de ponta a ponta.
- Senhas novas respeitam os 72 **bytes UTF-8** do bcrypt em cadastro, troca e recuperação. Senhas existentes continuam aceitas para login; entrada limitada a 1024 caracteres para compatibilidade com dados antigos.
- Rate limiter limita a quantidade de identidades em memória no momento de inserir, recusa novas identidades quando cheio e não remove bloqueios ativos para liberar espaço. Cada middleware tem armazenamento independente. Uma saturação ainda pode negar acesso legítimo: mitigação de disponibilidade exige WAF/store distribuído.
- Testes negativos verificam que trocar um ID de tarefa não autoriza alterar/excluir registros de outra conta.
- CI executa auditoria de dependências de produção e passa a validar esta branch.

## Evidência de testes locais

Execução em 12/12/2026: `pnpm test` passou com **85 testes Vitest e 5 testes Node**, total 90. O total inclui testes funcionais e de operação; não significa 90 ataques diferentes. `pnpm --dir server typecheck` e `pnpm security:check` também passaram.

Casos de segurança executados:

- JWT: assinatura incorreta, algoritmo não permitido, emissor/audiência incorretos, expiração, ausência de campo obrigatório e epoch antigo/ausente recusados; sessão nova aceita.
- OAuth: início contém PKCE S256 e nonce; cookie de fluxo HTTP-only e expiração curta; retorno sem cookie, com state incorreto, provedor trocado ou fluxo expirado recusado; não vincula conta existente apenas por e-mail.
- Recuperação: senha atual exigida para emitir código; só hash armazenado; código incorreto ou inexistente recusado; compare-and-clear de uso único e senha em hash verificados com banco simulado.
- Login/senha: comparação bcrypt também para conta inexistente, nenhuma autenticação com conta ausente, validação do limite UTF-8 de senhas novas.
- Rate limit: excesso retorna 429/Retry-After; armazenamento cheio recusa novas identidades sem remover bloqueio ativo.
- Autorização: alteração de status e exclusão de tarefa estrangeira recusadas antes de mutação, com banco simulado.
- HTTP local real, Express completo com banco simulado: seis rotas protegidas sem sessão retornam 401; cookie falsificado retorna 401; escrita sem Origin, com Origin malicioso ou `null` retorna 403; origem configurada permite logout com atributos de cookie; corpo acima de 1 MiB retorna 413; JSON inválido retorna 400 sem stack; headers de segurança presentes e CORS não autoriza origem maliciosa; provedor OAuth não configurado retorna 503.
- Verificações operacionais impedem scripts de teste contra banco remoto ou banco local não descartável e detectam falso sucesso de API servido por fallback SPA.

**Não executado nesta máquina:** suíte com PostgreSQL descartável real, porque não há engine Docker disponível nem executável PostgreSQL instalado detectado; autenticação real no Google/GitHub, por falta de credenciais configuradas. O CI contém PostgreSQL descartável e executa integração, mas seu resultado remoto não foi verificado nesta rodada. Testes de assinatura ID-token/JWKS, e-mail não verificado dos provedores e cookies no navegador publicado ainda precisam de cobertura e homologação. Os testes com mocks não comprovam essas propriedades em produção.

## Antes de publicar autenticação

1. Homologar migração em banco descartável e OAuth real nos dois provedores, incluindo cancelamento, retorno inválido e conta já existente.
2. Configurar credenciais, callbacks HTTPS, cookies no domínio correto e epoch idêntico em todas as instâncias.
3. Planejar revogação individual de sessões. Não tratar logout atual como revogação de token copiado.
4. Exigir reautenticação e confirmação do novo endereço antes de permitir mudança de e-mail; o fluxo atual permite mudança só com sessão válida.
5. Ativar monitoramento, rate limit compartilhado e backup/restauração verificados na infraestrutura.

## Referências pesquisadas

- [OWASP ASVS no GitHub](https://github.com/OWASP/ASVS): requisitos verificáveis de segurança.
- [OWASP Cheat Sheet Series no GitHub](https://github.com/OWASP/CheatSheetSeries): autenticação, autorização, sessões e validação.
- [Prevenção de IDOR](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html): verificar permissão para cada objeto.
- [Reddit r/node — ameaças em autenticação](https://www.reddit.com/r/node/comments/1as7en8): discussão localizada pela busca; a página completa não ficou acessível. Apenas contexto de comunidade, sem usar comentários como prova técnica.

Nenhuma ferramenta ofensiva de repositório aleatório foi instalada ou executada.
