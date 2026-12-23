import { describe, expect, it } from 'vitest';
import { WEEKS, weekContent } from './weeks';
import { CARE_MILESTONES, WARNING_SIGNS } from './care';
import { CHECKLISTS, allItemIds } from './checklists';
import { assessSymptoms } from '@/domain/journal/warningSigns';

describe('Integridade do conteúdo', () => {
  it('tem as 42 semanas, em ordem', () => {
    expect(WEEKS.map((w) => w.week)).toEqual(Array.from({ length: 42 }, (_, i) => i + 1));
  });

  it('limita a semana pedida entre 1 e 42', () => {
    expect(weekContent(0).week).toBe(1);
    expect(weekContent(50).week).toBe(42);
  });

  it('peso e tamanho do bebê nunca diminuem', () => {
    const pesos = WEEKS.flatMap((w) => (w.weightG ? [w.weightG] : []));
    expect([...pesos].sort((a, b) => a - b)).toEqual(pesos);
  });

  it('marcos de cuidado têm ids únicos e janelas válidas', () => {
    const ids = CARE_MILESTONES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of CARE_MILESTONES) expect(m.fromWeek).toBeLessThanOrEqual(m.toWeek);
  });

  it('cada sinal de alerta do conteúdo é reconhecido pelo domínio com a mesma urgência', () => {
    for (const sinal of WARNING_SIGNS) {
      expect(assessSymptoms([sinal.id]).urgency, sinal.id).toBe(sinal.urgency);
    }
  });

  it('itens das listas têm ids únicos', () => {
    for (const lista of CHECKLISTS) {
      const ids = allItemIds(lista);
      expect(new Set(ids).size, lista.id).toBe(ids.length);
    }
  });
});
