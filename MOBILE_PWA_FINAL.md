# Fase 32 — Experiência Mobile/PWA final

## Mobile
- Navegação inferior com 5 destinos principais + menu “Mais”.
- Menu “Mais” dá acesso aos módulos secundários sem superlotar a barra inferior.
- Safe areas para notch/home indicator.
- Inputs com 16px no mobile para evitar zoom automático do Safari iOS.
- Alvos de toque maiores.
- Conteúdo com padding inferior suficiente para não ficar atrás da navegação.

## Offline
`ConnectivityBanner` informa quando o navegador está offline.
O Service Worker continua sem cachear `/api/*`, portanto dados privados não são tratados como atualizados quando a conexão cai.

## PWA
Manifest ganhou:
- id;
- lang;
- categories;
- display_override;
- atalhos Hoje, Tarefas, Assistente e Agenda.

Cache do app shell subiu para `lifetracker-shell-v2`.

## Standalone
Quando instalado como PWA, o app reduz comportamentos de seleção acidental, mantendo seleção normal em inputs/textarea.

## Banco
Nenhuma migration nova.
