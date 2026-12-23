export function toggleItem(doneIds: readonly string[], id: string): string[] {
  return doneIds.includes(id) ? doneIds.filter((d) => d !== id) : [...doneIds, id];
}

export function checklistProgress(allIds: readonly string[], doneIds: readonly string[]) {
  const done = allIds.filter((id) => doneIds.includes(id)).length;
  const total = allIds.length;
  return { done, total, ratio: total === 0 ? 0 : done / total };
}
