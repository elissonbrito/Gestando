import { describe, expect, it } from 'vitest';
import { buildOverview } from './overview';
import type { PregnancyProfile } from './model';

const perfil: PregnancyProfile = { motherName: 'Ana', partnerName: 'Léo', lastPeriod: '2026-06-01' };

describe('Visão do dia', () => {
  it('com 27s6d mostra o conteúdo da semana 27, coerente com o 2º trimestre', () => {
    const v = buildOverview({ profile: perfil, today: '2026-12-13', careDone: [], appointments: [] });
    expect(v.week.week).toBe(27);
    expect(v.trimester.trimester).toBe(2);
  });

  it('junta idade gestacional, conteúdo da semana e trimestre', () => {
    const v = buildOverview({ profile: perfil, today: '2026-10-19', careDone: [], appointments: [] });
    expect(v.age.weeks).toBe(20);
    expect(v.week.week).toBe(20); // conteúdo acompanha as semanas completas, como no pré-natal
    expect(v.trimester.trimester).toBe(2);
  });

  it('esconde cuidados exclusivos de Rh negativo para quem não é Rh negativo', () => {
    const hoje = '2026-12-14'; // 28 semanas
    const semRh = buildOverview({ profile: perfil, today: hoje, careDone: [], appointments: [] });
    const comRh = buildOverview({ profile: { ...perfil, rhNegative: true }, today: hoje, careDone: [], appointments: [] });
    const ids = (v: typeof semRh) => v.care.now.map((c) => c.id);
    expect(ids(semRh)).not.toContain('coombs-anti-d');
    expect(ids(comRh)).toContain('coombs-anti-d');
  });

  it('mostra a próxima consulta agendada a partir de hoje', () => {
    const v = buildOverview({
      profile: perfil,
      today: '2026-10-19',
      careDone: [],
      appointments: [
        { id: 'a', date: '2026-10-01', title: 'Passada' },
        { id: 'c', date: '2026-11-20', title: 'Depois' },
        { id: 'b', date: '2026-10-19', title: 'Hoje' },
      ],
    });
    expect(v.nextAppointment?.title).toBe('Hoje');
  });

  it('a mensagem acolhedora do dia é a mesma durante o dia todo', () => {
    const a = buildOverview({ profile: perfil, today: '2026-10-19', careDone: [], appointments: [] });
    const b = buildOverview({ profile: perfil, today: '2026-10-19', careDone: [], appointments: [] });
    expect(a.dailyMessage).toBe(b.dailyMessage);
  });

  it('chama o bebê pelo nome quando ele já tem nome', () => {
    expect(buildOverview({ profile: { ...perfil, babyName: 'Lia' }, today: '2026-10-19', careDone: [], appointments: [] }).babyLabel).toBe('Lia');
    expect(buildOverview({ profile: perfil, today: '2026-10-19', careDone: [], appointments: [] }).babyLabel).toBe('o bebê');
  });
});
