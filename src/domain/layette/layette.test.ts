import { describe, expect, it } from 'vitest';
import { filterLayette, layetteProgress, missingEssentials, type LayetteItem } from './layette';

const itens: LayetteItem[] = [
  { id: 'berco', tier: 'essencial' },
  { id: 'bebe-conforto', tier: 'essencial' },
  { id: 'babá-eletronica', tier: 'opcional' },
  { id: 'poltrona', tier: 'opcional' },
  { id: 'berco-portatil-design', tier: 'luxo' },
];

describe('Enxoval: essencial, opcional e luxo', () => {
  it('mostra tudo quando nenhum nível é escolhido', () => {
    expect(filterLayette(itens, { tier: 'todos', bought: [] })).toHaveLength(5);
  });

  it('filtra só os itens do nível escolhido', () => {
    expect(filterLayette(itens, { tier: 'essencial', bought: [] }).map((i) => i.id)).toEqual(['berco', 'bebe-conforto']);
    expect(filterLayette(itens, { tier: 'luxo', bought: [] }).map((i) => i.id)).toEqual(['berco-portatil-design']);
  });

  it('pode esconder o que já foi comprado', () => {
    const visiveis = filterLayette(itens, { tier: 'essencial', bought: ['berco'], hideBought: true });
    expect(visiveis.map((i) => i.id)).toEqual(['bebe-conforto']);
  });

  it('calcula o progresso geral e por nível, ignorando ids que não existem mais', () => {
    const p = layetteProgress(itens, ['berco', 'poltrona', 'item-antigo']);
    expect(p.total).toEqual({ done: 2, total: 5, ratio: 0.4 });
    expect(p.essencial).toEqual({ done: 1, total: 2, ratio: 0.5 });
    expect(p.opcional).toEqual({ done: 1, total: 2, ratio: 0.5 });
    expect(p.luxo).toEqual({ done: 0, total: 1, ratio: 0 });
  });

  it('lista os essenciais que ainda faltam, na ordem da lista', () => {
    expect(missingEssentials(itens, ['berco']).map((i) => i.id)).toEqual(['bebe-conforto']);
    expect(missingEssentials(itens, ['berco', 'bebe-conforto'])).toEqual([]);
  });
});
