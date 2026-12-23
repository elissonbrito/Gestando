import { addDays, daysBetween, type IsoDate } from '../shared/localDate';

export const PREGNANCY_LENGTH_DAYS = 280; // 40 semanas (regra de Naegele)
const MAX_WEEKS = 44;
const SECOND_TRIMESTER_START_WEEK = 14;
const THIRD_TRIMESTER_START_WEEK = 28;
const TERM_START_WEEK = 37;
const POST_TERM_START_WEEK = 42;

export type Trimester = 1 | 2 | 3;
export type Term = 'pre-termo' | 'a-termo' | 'pos-termo';

export interface GestationalAge {
  totalDays: number;
  /** Semanas completas (ex.: 8 em "8s5d"). */
  weeks: number;
  /** Dias além das semanas completas (0–6). */
  days: number;
  /** Semana em curso (8s5d → "9ª semana"). */
  currentWeek: number;
  /**
   * Semana usada para exibir conteúdo: as semanas completas (mínimo 1), como a
   * equipe de pré-natal fala ("27 semanas e 6 dias" → conteúdo da semana 27).
   * Mantém conteúdo e trimestre sempre coerentes.
   */
  displayWeek: number;
  trimester: Trimester;
  term: Term;
  dueDate: IsoDate;
  daysUntilDue: number;
  /** 0 a 1 em relação às 40 semanas. */
  progress: number;
}

export class GestationalAgeError extends Error {
  override name = 'GestationalAgeError';
}

export function dueDateFromLastPeriod(lastPeriod: IsoDate): IsoDate {
  return addDays(lastPeriod, PREGNANCY_LENGTH_DAYS);
}

export function lastPeriodFromDueDate(dueDate: IsoDate): IsoDate {
  return addDays(dueDate, -PREGNANCY_LENGTH_DAYS);
}

export function lastPeriodFromUltrasound(examDate: IsoDate, weeks: number, days: number): IsoDate {
  return addDays(examDate, -(weeks * 7 + days));
}

export function trimesterOf(completedWeeks: number): Trimester {
  if (completedWeeks < SECOND_TRIMESTER_START_WEEK) return 1;
  if (completedWeeks < THIRD_TRIMESTER_START_WEEK) return 2;
  return 3;
}

function termOf(completedWeeks: number): Term {
  if (completedWeeks < TERM_START_WEEK) return 'pre-termo';
  if (completedWeeks < POST_TERM_START_WEEK) return 'a-termo';
  return 'pos-termo';
}

export function gestationalAgeOn(lastPeriod: IsoDate, today: IsoDate): GestationalAge {
  const totalDays = daysBetween(lastPeriod, today);
  if (totalDays < 0) {
    throw new GestationalAgeError('A data da última menstruação não pode estar no futuro.');
  }
  if (totalDays > MAX_WEEKS * 7) {
    throw new GestationalAgeError(
      `Essa data indica mais de ${MAX_WEEKS} semanas de gestação. Confira a data informada.`,
    );
  }

  const weeks = Math.floor(totalDays / 7);
  const dueDate = dueDateFromLastPeriod(lastPeriod);
  return {
    totalDays,
    weeks,
    days: totalDays % 7,
    currentWeek: weeks + 1,
    displayWeek: Math.max(weeks, 1),
    trimester: trimesterOf(weeks),
    term: termOf(weeks),
    dueDate,
    daysUntilDue: daysBetween(today, dueDate),
    progress: Math.min(totalDays / PREGNANCY_LENGTH_DAYS, 1),
  };
}
