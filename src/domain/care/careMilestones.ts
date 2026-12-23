export type MilestoneKind = 'exame' | 'vacina' | 'consulta' | 'cuidado';

export interface CareMilestone {
  id: string;
  kind: MilestoneKind;
  title: string;
  /** Semana gestacional (completa) em que a janela começa. */
  fromWeek: number;
  /** Última semana da janela (inclusiva). */
  toWeek: number;
  description?: string;
  why?: string;
}

export interface ClassifiedMilestones<T extends CareMilestone = CareMilestone> {
  now: T[];
  upcoming: T[];
  overdue: T[];
  done: T[];
}

const UPCOMING_HORIZON_WEEKS = 6;

export function classifyMilestones<T extends CareMilestone>(
  milestones: readonly T[],
  { completedWeeks, doneIds }: { completedWeeks: number; doneIds: readonly string[] },
): ClassifiedMilestones<T> {
  const done = new Set(doneIds);
  const result: ClassifiedMilestones<T> = { now: [], upcoming: [], overdue: [], done: [] };

  for (const m of milestones) {
    if (done.has(m.id)) result.done.push(m);
    else if (completedWeeks > m.toWeek) result.overdue.push(m);
    else if (completedWeeks >= m.fromWeek) result.now.push(m);
    else if (m.fromWeek - completedWeeks <= UPCOMING_HORIZON_WEEKS) result.upcoming.push(m);
  }
  return result;
}
