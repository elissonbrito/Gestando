export type BmiCategory = 'baixo-peso' | 'adequado' | 'sobrepeso' | 'obesidade';

interface Band {
  category: BmiCategory;
  totalRangeKg: [number, number];
  /** Ganho semanal (kg) no 2º e 3º trimestres. */
  weeklyRangeKg: [number, number];
}

const BANDS: Record<BmiCategory, Band> = {
  'baixo-peso': { category: 'baixo-peso', totalRangeKg: [12.5, 18], weeklyRangeKg: [0.44, 0.58] },
  adequado: { category: 'adequado', totalRangeKg: [11.5, 16], weeklyRangeKg: [0.35, 0.5] },
  sobrepeso: { category: 'sobrepeso', totalRangeKg: [7, 11.5], weeklyRangeKg: [0.23, 0.33] },
  obesidade: { category: 'obesidade', totalRangeKg: [5, 9], weeklyRangeKg: [0.17, 0.27] },
};

/** Faixa esperada de ganho no 1º trimestre (kg). */
const FIRST_TRIMESTER_RANGE: [number, number] = [0.5, 2];
const FIRST_TRIMESTER_END_WEEK = 13;

export function bodyMassIndex(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

function bandFor(bmi: number): Band {
  if (bmi < 18.5) return BANDS['baixo-peso'];
  if (bmi < 25) return BANDS.adequado;
  if (bmi < 30) return BANDS.sobrepeso;
  return BANDS.obesidade;
}

export interface WeightGainInput {
  preBmi: number;
  preWeightKg: number;
  currentWeightKg: number;
  completedWeeks: number;
}

export interface WeightGainGuidance {
  category: BmiCategory;
  totalRangeKg: [number, number];
  expectedSoFarKg: [number, number];
  gainedKg: number;
  status: 'abaixo' | 'dentro' | 'acima';
}

export function weightGainGuidance(input: WeightGainInput): WeightGainGuidance {
  const band = bandFor(input.preBmi);
  const weeksAfterFirst = Math.max(input.completedWeeks - FIRST_TRIMESTER_END_WEEK, 0);
  const firstTriShare = Math.min(input.completedWeeks / FIRST_TRIMESTER_END_WEEK, 1);
  const expectedSoFarKg: [number, number] = [
    round(FIRST_TRIMESTER_RANGE[0] * firstTriShare + band.weeklyRangeKg[0] * weeksAfterFirst),
    round(FIRST_TRIMESTER_RANGE[1] * firstTriShare + band.weeklyRangeKg[1] * weeksAfterFirst),
  ];
  const gainedKg = round(input.currentWeightKg - input.preWeightKg);
  const status = gainedKg < expectedSoFarKg[0] ? 'abaixo' : gainedKg > expectedSoFarKg[1] ? 'acima' : 'dentro';

  return { category: band.category, totalRangeKg: band.totalRangeKg, expectedSoFarKg, gainedKg, status };
}

const round = (n: number) => Math.round(n * 10) / 10;
