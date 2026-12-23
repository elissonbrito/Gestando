import { describe, expect, it } from 'vitest';
import { checklistProgress, toggleItem } from './checklist';

describe('Listas (mala da maternidade, enxoval, plano de parto)', () => {
  it('marca e desmarca itens sem alterar o original', () => {
    const feitos: string[] = [];
    const depois = toggleItem(feitos, 'documentos');
    expect(depois).toEqual(['documentos']);
    expect(feitos).toEqual([]);
    expect(toggleItem(depois, 'documentos')).toEqual([]);
  });

  it('calcula o progresso considerando apenas itens existentes', () => {
    expect(checklistProgress(['a', 'b', 'c', 'd'], ['a', 'c', 'x'])).toEqual({ done: 2, total: 4, ratio: 0.5 });
  });

  it('lista vazia tem progresso zero', () => {
    expect(checklistProgress([], [])).toEqual({ done: 0, total: 0, ratio: 0 });
  });
});
