# ADR-001: PWA com React + TypeScript + Vite

**Status**: aceito · 22/12/2026

## Contexto
O app é de uso pessoal, para um casal com dois celulares (possivelmente Android e iPhone). O usuário domina TypeScript/React.

## Decisão
Um Progressive Web App (Vite + React + vite-plugin-pwa), instalável pela opção "Adicionar à tela inicial".

## Consequências
- ➕ Um único código para Android, iPhone e desktop, sem loja e com deploy instantâneo.
- ➕ Funciona offline (service worker).
- ➖ Push no iOS exige o PWA instalado (iOS 16.4 ou mais recente); não há widgets nativos.
- **Custo de mudança**: `domain/`, `application/` e `content/` são TypeScript puro e são reaproveitados em React Native ou Expo. Só a `ui/` é reescrita.
- **Gatilho para revisitar**: precisar de notificações confiáveis no iPhone, widgets ou integração com Saúde/Health Connect.
