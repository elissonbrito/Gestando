import { checklistProgress } from '@/domain/checklist/checklist';

/** Nível de prioridade de um item do enxoval. */
export type Tier = 'essencial' | 'opcional' | 'luxo';
export const TIERS: readonly Tier[] = ['essencial', 'opcional', 'luxo'];

export interface LayetteItem {
  id: string;
  tier: Tier;
}

export interface LayetteFilter {
  tier: Tier | 'todos';
  bought: readonly string[];
  hideBought?: boolean;
}

export function filterLayette<T extends LayetteItem>(items: readonly T[], filter: LayetteFilter): T[] {
  return items.filter(
    (item) =>
      (filter.tier === 'todos' || item.tier === filter.tier) && !(filter.hideBought && filter.bought.includes(item.id)),
  );
}

type Progress = ReturnType<typeof checklistProgress>;

export function layetteProgress(items: readonly LayetteItem[], bought: readonly string[]): Record<Tier | 'total', Progress> {
  const ids = (tier?: Tier) => items.filter((i) => !tier || i.tier === tier).map((i) => i.id);
  return {
    total: checklistProgress(ids(), bought),
    essencial: checklistProgress(ids('essencial'), bought),
    opcional: checklistProgress(ids('opcional'), bought),
    luxo: checklistProgress(ids('luxo'), bought),
  };
}

export function missingEssentials<T extends LayetteItem>(items: readonly T[], bought: readonly string[]): T[] {
  return items.filter((i) => i.tier === 'essencial' && !bought.includes(i.id));
}
