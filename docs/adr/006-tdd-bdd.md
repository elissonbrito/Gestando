# ADR-006: TDD + BDD com Vitest e Gherkin em português

**Status**: aceito · 22/12/2026

## Decisão
- **TDD**: todo comportamento do domínio e da aplicação nasce de um teste vermelho (`*.test.ts`).
- **BDD**: os critérios de aceite ficam em `features/*.feature` (`# language: pt`: Funcionalidade, Cenário, Dado, Quando, Então), executados pelo `@amiceli/vitest-cucumber` no mesmo runner.
- **Contrato**: todo adaptador de `DocumentStore` passa pela mesma suíte (`documentStoreContract`).

## Convenções
- Os nomes de testes descrevem comportamento em português ("registrar sangramento mostra orientação de emergência").
- Os cenários BDD que renderizam UI limpam a tela em `AfterEachScenario` (cada passo é um teste do Vitest).
- Funções pequenas, nomes do domínio em português no conteúdo e em inglês no código, sem números mágicos (constantes nomeadas: `MAX_INTERVAL_MIN`, `KICK_GOAL`...).
