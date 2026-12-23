import { describe, expect, it } from 'vitest';
import {
  GestationalAgeError,
  dueDateFromLastPeriod,
  gestationalAgeOn,
  lastPeriodFromDueDate,
  lastPeriodFromUltrasound,
} from './gestationalAge';

describe('Regra de Naegele (DPP = DUM + 280 dias)', () => {
  it('calcula a data provável do parto a partir da DUM', () => {
    expect(dueDateFromLastPeriod('2026-06-01')).toBe('2027-03-08');
  });

  it('faz o caminho inverso: DUM a partir da DPP', () => {
    expect(lastPeriodFromDueDate('2027-03-08')).toBe('2026-06-01');
  });

  it('estima a DUM pela ultrassonografia (data do exame e idade gestacional medida)', () => {
    // exame em 2026-08-01 mostrando 8 semanas e 3 dias => DUM 59 dias antes
    expect(lastPeriodFromUltrasound('2026-08-01', 8, 3)).toBe('2026-06-03');
  });
});

describe('Idade gestacional em uma data', () => {
  const dum = '2026-06-01';

  it('informa semanas e dias completos', () => {
    const ig = gestationalAgeOn(dum, '2026-08-01');
    expect(ig.weeks).toBe(8);
    expect(ig.days).toBe(5);
    expect(ig.totalDays).toBe(61);
  });

  it('a "semana atual" é a semana em curso (8s5d está vivendo a 9ª semana)', () => {
    expect(gestationalAgeOn(dum, '2026-08-01').currentWeek).toBe(9);
  });

  it('o conteúdo exibido segue as semanas completas, com mínimo de 1', () => {
    expect(gestationalAgeOn(dum, '2026-08-01').displayWeek).toBe(8);
    expect(gestationalAgeOn(dum, '2026-06-03').displayWeek).toBe(1);
  });

  it.each([
    ['2026-09-06', 1], // 13s6d
    ['2026-09-07', 2], // 14s0d
    ['2026-12-13', 2], // 27s6d
    ['2026-12-14', 3], // 28s0d
  ])('em %s está no %io trimestre', (hoje, trimestre) => {
    expect(gestationalAgeOn(dum, hoje).trimester).toBe(trimestre);
  });

  it('conta os dias que faltam para a DPP e o progresso', () => {
    const ig = gestationalAgeOn(dum, '2026-10-19'); // 140 dias = metade
    expect(ig.daysUntilDue).toBe(140);
    expect(ig.progress).toBeCloseTo(0.5);
  });

  it.each([
    ['2027-02-14', 'pre-termo'], // 36s6d
    ['2027-02-15', 'a-termo'], // 37s0d
    ['2027-03-21', 'a-termo'], // 41s6d
    ['2027-03-22', 'pos-termo'], // 42s0d
  ])('em %s a gestação é %s', (hoje, esperado) => {
    expect(gestationalAgeOn(dum, hoje).term).toBe(esperado);
  });

  it('não aceita DUM no futuro', () => {
    expect(() => gestationalAgeOn('2026-12-25', '2026-12-22')).toThrow(GestationalAgeError);
  });

  it('não aceita gestação com mais de 44 semanas (provável erro de digitação)', () => {
    expect(() => gestationalAgeOn('2025-01-01', '2026-12-22')).toThrow(/44 semanas/);
  });
});
