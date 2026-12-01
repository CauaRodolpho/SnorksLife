# LifeTracker PWA

A Fase 18 adiciona instalação como aplicativo usando Web App Manifest e Service Worker.

## O que funciona
- Instalação no desktop e Android em navegadores compatíveis.
- Ícone e modo `standalone`.
- App shell disponível quando a rede falha.
- Cache apenas de recursos estáticos da mesma origem.
- Requisições `/api` nunca são colocadas em cache pelo Service Worker.
- Atalhos do aplicativo para Tarefas, Treinos e Financeiro.

## Limite do modo offline
Os dados privados continuam dependentes da API e do banco. Esta fase não grava operações offline para sincronizar depois. Assim evitamos mostrar dados antigos como se fossem atuais.

## Push
O Service Worker já fornece a fundação técnica, mas Web Push real ainda precisa de inscrição Push/VAPID no backend.
