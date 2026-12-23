import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isValidIsoDate, toIsoDate } from './localDate';

describe('localDate', () => {
  it('soma dias atravessando meses e anos', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('subtrai dias com valor negativo', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('calcula a diferença em dias sem sofrer com horário de verão', () => {
    expect(daysBetween('2026-01-01', '2026-12-31')).toBe(364);
    expect(daysBetween('2026-05-10', '2026-05-01')).toBe(-9);
  });

  it('valida datas ISO reais', () => {
    expect(isValidIsoDate('2026-02-29')).toBe(false);
    expect(isValidIsoDate('2028-02-29')).toBe(true);
    expect(isValidIsoDate('29/02/2028')).toBe(false);
  });

  it('converte Date para ISO usando o dia local', () => {
    expect(toIsoDate(new Date(2026, 11, 22, 23, 59))).toBe('2026-12-22');
  });
});
