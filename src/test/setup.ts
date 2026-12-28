import '@testing-library/jest-dom/vitest';
import { afterEach, expect } from 'vitest';
import { cleanup } from '@testing-library/react';

/**
 * A limpeza automática do Testing Library está desligada (RTL_SKIP_AUTO_CLEANUP)
 * porque, nos cenários BDD, cada passo Dado/Quando/Então é um teste separado e a
 * tela precisa sobreviver entre eles. Ali a limpeza é feita em AfterEachScenario.
 */
afterEach(() => {
  if (expect.getState().testPath?.includes('/features/')) return;
  cleanup();
  globalThis.localStorage?.clear(); // ausente nos testes que rodam em ambiente node
});
