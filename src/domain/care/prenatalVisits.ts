import { addDays, type IsoDate } from '../shared/localDate';

const MONTHLY = 30;
const BIWEEKLY = 15;
const WEEKLY = 7;

/** Até 28 semanas: mensal; 28–36: quinzenal; 36+: semanal (Caderneta da Gestante/MS). */
export function recommendedVisitIntervalDays(completedWeeks: number): number {
  if (completedWeeks < 28) return MONTHLY;
  if (completedWeeks < 36) return BIWEEKLY;
  return WEEKLY;
}

interface NextVisitInput {
  lastVisit: IsoDate | undefined;
  completedWeeks: number;
  today?: IsoDate;
}

export function suggestNextVisit({ lastVisit, completedWeeks, today }: NextVisitInput): IsoDate {
  if (!lastVisit) {
    if (!today) throw new RangeError('Informe a data de hoje quando não houver consulta anterior.');
    return today;
  }
  return addDays(lastVisit, recommendedVisitIntervalDays(completedWeeks));
}
