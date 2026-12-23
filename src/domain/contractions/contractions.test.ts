import { describe, expect, it } from 'vitest';
import { analyzeContractions, type Contraction } from './contractions';

const min = 60_000;
const t0 = Date.UTC(2027, 2, 1, 10, 0);

/** Gera contrações a cada `everyMin` minutos durando `lastSec` segundos. */
function serie(qtd: number, everyMin: number, lastSec: number): Contraction[] {
  return Array.from({ length: qtd }, (_, i) => {
    const start = t0 + i * everyMin * min;
    return { start, end: start + lastSec * 1000 };
  });
}

describe('Análise das contrações', () => {
  it('sem contrações, não há o que analisar', () => {
    expect(analyzeContractions([], t0).advice).toBe('registre');
  });

  it('calcula duração média e intervalo médio (início a início)', () => {
    const r = analyzeContractions(serie(4, 10, 40), t0 + 40 * min);
    expect(r.averageDurationSec).toBe(40);
    expect(r.averageIntervalMin).toBe(10);
  });

  it('contrações espaçadas e curtas: observar com calma', () => {
    const r = analyzeContractions(serie(5, 15, 30), t0 + 70 * min);
    expect(r.advice).toBe('observe');
  });

  it('regra 5-1-1: a cada 5 min, durando 1 min, por 1 hora → hora de ir para a maternidade', () => {
    const r = analyzeContractions(serie(13, 5, 60), t0 + 61 * min);
    expect(r.advice).toBe('maternidade');
  });

  it('padrão de 5-1-1 há menos de uma hora: preparar-se', () => {
    const r = analyzeContractions(serie(6, 5, 60), t0 + 26 * min);
    expect(r.advice).toBe('prepare');
  });

  it('considera apenas a última hora de registros', () => {
    const antigas = serie(3, 5, 60).map((c) => ({ start: c.start - 5 * 60 * min, end: c.end - 5 * 60 * min }));
    const r = analyzeContractions([...antigas, ...serie(2, 20, 30)], t0 + 25 * min);
    expect(r.countLastHour).toBe(2);
  });
});
