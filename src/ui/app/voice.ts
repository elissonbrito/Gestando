import type { PregnancyProfile, Role } from '@/application/model';

/** Linguagem que muda conforme quem está usando: a mãe ou a parceria. */
export function voice(role: Role, profile: PregnancyProfile) {
  const isMother = role === 'mae';
  const mother = profile.motherName;
  return {
    isMother,
    greetingName: isMother ? mother : profile.partnerName ?? 'você',
    sheIs: isMother ? 'Você está' : `${mother} está`,
    yourBody: isMother ? 'Seu corpo' : `O corpo de ${mother}`,
    bodyHeading: isMother ? 'Com você' : `Com ${mother}`,
  };
}

export function greeting(hour: number) {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
