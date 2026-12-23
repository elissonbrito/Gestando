import { classifyMilestones } from '@/domain/care/careMilestones';
import { gestationalAgeOn } from '@/domain/pregnancy/gestationalAge';
import { daysBetween, type IsoDate } from '@/domain/shared/localDate';
import { CARE_MILESTONES, DAILY_MESSAGES, TRIMESTERS } from '@/content/care';
import { weekContent } from '@/content/weeks';
import type { Appointment, PregnancyProfile } from './model';

interface OverviewInput {
  profile: PregnancyProfile;
  today: IsoDate;
  careDone: readonly string[];
  appointments: readonly Appointment[];
}

export function applicableCare(profile: PregnancyProfile) {
  return CARE_MILESTONES.filter((c) => c.condition !== 'rh-negativo' || profile.rhNegative === true);
}

export function buildOverview({ profile, today, careDone, appointments }: OverviewInput) {
  const age = gestationalAgeOn(profile.lastPeriod, today);
  return {
    age,
    week: weekContent(age.displayWeek),
    trimester: TRIMESTERS[age.trimester - 1]!,
    care: classifyMilestones(applicableCare(profile), { completedWeeks: age.weeks, doneIds: careDone }),
    nextAppointment: nextAppointment(appointments, today),
    dailyMessage: messageOfTheDay(today),
    babyLabel: profile.babyName?.trim() || 'o bebê',
  };
}

export type Overview = ReturnType<typeof buildOverview>;

export function nextAppointment(appointments: readonly Appointment[], today: IsoDate) {
  return [...appointments]
    .filter((a) => daysBetween(today, a.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))[0];
}

function messageOfTheDay(today: IsoDate): string {
  const dayNumber = daysBetween('2000-01-01', today);
  return DAILY_MESSAGES[dayNumber % DAILY_MESSAGES.length]!;
}
