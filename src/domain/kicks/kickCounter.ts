export const KICK_GOAL = 10;
const WINDOW_MS = 2 * 3_600_000;

export type KickStatus = 'contando' | 'ok' | 'procure-atendimento';

export interface KickSessionInput {
  startedAt: number;
  kicks: readonly number[];
  now: number;
}

export interface KickEvaluation {
  status: KickStatus;
  count: number;
  remaining: number;
  minutesToTen?: number;
}

export function evaluateKickSession({ startedAt, kicks, now }: KickSessionInput): KickEvaluation {
  const inWindow = kicks.filter((k) => k - startedAt <= WINDOW_MS).sort((a, b) => a - b);
  const count = inWindow.length;
  const remaining = Math.max(KICK_GOAL - count, 0);

  if (count >= KICK_GOAL) {
    const tenth = inWindow[KICK_GOAL - 1]!;
    return { status: 'ok', count, remaining, minutesToTen: Math.round((tenth - startedAt) / 60_000) };
  }
  const status: KickStatus = now - startedAt > WINDOW_MS ? 'procure-atendimento' : 'contando';
  return { status, count, remaining };
}
