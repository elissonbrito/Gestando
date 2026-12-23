export interface Contraction {
  /** epoch ms */
  start: number;
  end: number;
}

export type ContractionAdvice = 'registre' | 'observe' | 'prepare' | 'maternidade';

export interface ContractionAnalysis {
  countLastHour: number;
  averageDurationSec: number;
  averageIntervalMin: number;
  advice: ContractionAdvice;
}

const HOUR_MS = 3_600_000;
const MAX_INTERVAL_MIN = 5;
const MIN_DURATION_SEC = 55; // tolerância para "cerca de 1 minuto"
const PATTERN_SPAN_MIN = 55; // padrão sustentado por cerca de 1 hora

const average = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;

export function analyzeContractions(all: readonly Contraction[], now: number): ContractionAnalysis {
  const recent = all.filter((c) => now - c.start <= HOUR_MS).sort((a, b) => a.start - b.start);
  if (recent.length === 0) {
    return { countLastHour: 0, averageDurationSec: 0, averageIntervalMin: 0, advice: 'registre' };
  }

  const durationsSec = recent.map((c) => (c.end - c.start) / 1000);
  const intervalsMin = recent.slice(1).map((c, i) => (c.start - recent[i]!.start) / 60_000);
  const averageDurationSec = Math.round(average(durationsSec));
  const averageIntervalMin = Math.round(average(intervalsMin) * 10) / 10;

  return {
    countLastHour: recent.length,
    averageDurationSec,
    averageIntervalMin,
    advice: adviceFor(recent, averageDurationSec, averageIntervalMin),
  };
}

function adviceFor(
  recent: readonly Contraction[],
  averageDurationSec: number,
  averageIntervalMin: number,
): ContractionAdvice {
  const hasPattern =
    recent.length >= 3 &&
    averageIntervalMin <= MAX_INTERVAL_MIN &&
    averageDurationSec >= MIN_DURATION_SEC;
  if (!hasPattern) return 'observe';

  const spanMin = (recent.at(-1)!.start - recent[0]!.start) / 60_000;
  return spanMin >= PATTERN_SPAN_MIN ? 'maternidade' : 'prepare';
}
