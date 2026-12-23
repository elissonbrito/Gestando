import { describe, expect, it } from 'vitest';
import { recommendedVisitIntervalDays, suggestNextVisit } from './prenatalVisits';

describe('Periodicidade das consultas de pré-natal (Ministério da Saúde)', () => {
  it.each([
    [10, 30], // até 28 semanas: mensal
    [27, 30],
    [28, 15], // 28 a 36: quinzenal
    [35, 15],
    [36, 7], // a partir de 36: semanal
    [40, 7],
  ])('com %i semanas o intervalo recomendado é de %i dias', (semanas, dias) => {
    expect(recommendedVisitIntervalDays(semanas)).toBe(dias);
  });

  it('sugere a próxima consulta a partir da última realizada', () => {
    expect(suggestNextVisit({ lastVisit: '2026-10-01', completedWeeks: 20 })).toBe('2026-10-31');
  });

  it('sem consulta registrada, sugere marcar o quanto antes (hoje)', () => {
    expect(suggestNextVisit({ lastVisit: undefined, completedWeeks: 8, today: '2026-08-01' })).toBe(
      '2026-08-01',
    );
  });
});
