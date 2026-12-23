# ADR-004: Sincronização com "última escrita vence" por documento

**Status**: aceito · 22/12/2026

## Decisão
Cada registro do diário, consulta e sessão de chutes é um documento próprio (`journal:<uuid>`), então duas pessoas registrando ao mesmo tempo **não conflitam**.

Documentos agregados (`care-done`, `checklist:*`, `profile`) usam "última escrita vence".

## Consequências
- ➕ Simples e previsível para 2 usuários.
- ➖ Se os dois marcarem itens diferentes da mesma lista no mesmo segundo, um pode sobrescrever o outro.
- **Gatilho**: o casal relatar um item "desmarcado sozinho" → trocar por documentos por item (`checklist:<lista>:<item>`) ou CRDT.
