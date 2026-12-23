# ADR-005: Conteúdo médico versionado no código

**Status**: aceito · 22/12/2026

## Decisão
O conteúdo fica em `src/content/*.ts`, tipado, com fontes em `SOURCES` e testes de integridade (`content.test.ts`): 42 semanas, ids únicos, alertas coerentes com o domínio.

## Consequências
- ➕ Revisão por diff no Git, com histórico do que mudou e quando.
- ➕ Um erro de digitação em um id de alerta quebra o teste, nunca chega à tela.
- ➖ Um revisor não técnico precisa de ajuda para editar. **Gatilho** → mover para JSON ou CMS mantendo os mesmos tipos.
- Revisão obrigatória **anual** ou quando o PNI ou o MS publicarem mudanças (ver `docs/conteudo-medico.md`).
