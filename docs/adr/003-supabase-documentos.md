# ADR-003: Supabase com documentos JSON por chave

**Status**: aceito · 22/12/2026

## Contexto
O casal precisa ver os mesmos dados em dois aparelhos, sem servidor para manter.

## Decisão
Supabase (Postgres, Auth, Realtime) com uma tabela `gestando_docs (pregnancy_id, key, value jsonb)` e RLS por membro.

Sem as variáveis `VITE_SUPABASE_*`, o app usa localStorage (modo local).

## Alternativas
- Tabelas normalizadas por entidade: mais migrações agora, sem consultas que justifiquem.
- Firebase: regras menos expressivas que SQL/RLS e mais aprisionamento.
- Back-end próprio: um servidor para manter, sem ganho no MVP.

## Consequências
- ➕ Esquema estável; novos recursos = novas chaves, sem migração.
- ➖ Consultas analíticas exigem `jsonb`. **Gatilho**: mais de ~5 mil documentos, ou relatórios complexos → normalizar o diário.
