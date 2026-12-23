import { describe, expect, it } from 'vitest';
import { evaluateKickSession } from './kickCounter';

const min = 60_000;

describe('Contagem de movimentos do bebê (10 movimentos em até 2 horas)', () => {
  it('10 movimentos em menos de 2 horas: tudo certo', () => {
    const kicks = Array.from({ length: 10 }, (_, i) => i * 5 * min);
    expect(evaluateKickSession({ startedAt: 0, kicks, now: 50 * min }).status).toBe('ok');
  });

  it('ainda contando dentro das 2 horas', () => {
    const r = evaluateKickSession({ startedAt: 0, kicks: [min, 2 * min], now: 30 * min });
    expect(r.status).toBe('contando');
    expect(r.remaining).toBe(8);
  });

  it('menos de 10 movimentos após 2 horas: procurar atendimento', () => {
    const r = evaluateKickSession({ startedAt: 0, kicks: [min, 2 * min, 3 * min], now: 121 * min });
    expect(r.status).toBe('procure-atendimento');
  });

  it('informa quanto tempo levou para chegar a 10', () => {
    const kicks = Array.from({ length: 12 }, (_, i) => (i + 1) * 3 * min);
    expect(evaluateKickSession({ startedAt: 0, kicks, now: 40 * min }).minutesToTen).toBe(30);
  });
});
