# ADR-002: Clean Architecture (portas e adaptadores)

**Status**: aceito · 22/12/2026

## Decisão
Quatro camadas, com dependências apontando para dentro:
`ui → application → domain`; `infrastructure` implementa `application/ports`.

- `domain/`: regras puras (idade gestacional, 5-1-1, alertas, peso). Sem React, sem I/O.
- `application/`: casos de uso (`Gestando`) e portas (`DocumentStore`, `Clock`, `IdGenerator`).
- `infrastructure/`: memória, localStorage, Supabase.
- `content/`: dados médicos tipados.

## Consequências
- ➕ TDD rápido: o domínio é testado em milissegundos, e o tempo é injetado (`Clock`).
- ➕ Trocar o Supabase por FastAPI (Python) = um `HttpDocumentStore` que passe no `documentStoreContract`.
- ➖ Um pouco mais de arquivos que um app "tudo no componente".
