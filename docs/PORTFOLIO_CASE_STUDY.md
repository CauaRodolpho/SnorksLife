# SnorksLife — software de organização pessoal com engenharia assistida por IA

## Texto curto para o portfólio

Conduzi a criação do SnorksLife, uma aplicação de organização pessoal que reúne tarefas, hábitos, metas, finanças, treinos e alimentação. Usei IA como apoio ao planejamento, implementação, diagnóstico e validação, mantendo explícitos os limites da solução. O produto tem frontend React/TypeScript, API Express, PostgreSQL, autenticação, PWA e publicação separada de frontend e backend.

## Problema e público

Pessoas que querem acompanhar a rotina sem espalhar registros entre várias ferramentas. A proposta permite começar por uma área, editar sugestões e consultar resumos dos próprios dados. O beta ainda precisa de avaliação de utilidade e retenção com pessoas reais.

## Minha contribuição e colaboração

Idealização, requisitos, prioridades, feedback de usabilidade, configuração das plataformas e direcionamento do desenvolvimento. A IA apoiou código, testes e documentação; o projeto não é apresentado como código integralmente escrito à mão. O registro detalhado está em `AI_DEVELOPMENT.md`.

## Decisões e desafios

- Proxy de mesma origem para autenticação por cookie.
- Monólito modular para manter entrega e operação proporcionais ao projeto.
- Consultas determinísticas e IA opcional; confirmação antes das ações propostas.
- Diagnóstico da configuração de migrations Prisma durante deploy.
- Guia e exemplos editáveis após feedback de dificuldade no primeiro uso.
- Dados fictícios em demonstração isolada, sem conta compartilhada.

## Resultado comprovado e limites

Aplicação publicada; tipos/builds e testes reproduzíveis; isolamento e recuperação exercitados em banco descartável. A matriz de evidências e o relatório desta rodada são a referência para números. Não há certificação de senioridade, escala ilimitada, conformidade jurídica nem adoção medida.

## Acesso

- Produto: https://lifetracker-ruddy.vercel.app/
- Demo fictícia: https://lifetracker-ruddy.vercel.app/demo
- Estudo público: https://lifetracker-ruddy.vercel.app/case-study
- Código: https://github.com/CauaRodolpho/Lifetracker (pode exigir acesso).

## Roteiro de vídeo / apresentação de 90 segundos

0–15s: problema e contribuição. 15–35s: abrir `/demo`, concluir uma atividade e conferir revisão. 35–55s: explicar navegador/proxy/API/banco. 55–75s: mostrar um teste de isolamento e o resultado do preflight. 75–90s: mencionar uma decisão com IA, uma limitação e o próximo experimento. Usar somente dados fictícios. Este roteiro não é uma gravação já produzida.

## Imagens

As prévias SVG em `public/portfolio` são ilustrações de interface criadas para apresentação, não capturas de contas nem resultados reais. Capturas de tela da demo podem complementar a galeria após validação visual. Não usar screenshots do painel pessoal como material de divulgação.
