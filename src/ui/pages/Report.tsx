import { applicableCare } from '@/application/overview';
import { COMMON_SYMPTOMS, MOODS } from '@/content/care';
import { gestationalAgeOn } from '@/domain/pregnancy/gestationalAge';
import { daysBetween, formatDateBr } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';

const REPORT_DAYS = 30;

/** Resumo imprimível para levar à consulta (equivalente ao "relatório médico" do Flo Premium). */
export function Report() {
  const { clock } = useGestando();
  const { data } = useData(async (a) => ({
    profile: await a.getProfile(),
    entries: await a.listJournal(),
    careDone: await a.getCareDone(),
    appointments: await a.listAppointments(),
  }));
  if (!data?.profile) return null;
  const today = clock.today();
  const age = gestationalAgeOn(data.profile.lastPeriod, today);
  const recent = data.entries.filter((e) => daysBetween(e.date, today) <= REPORT_DAYS);

  const symptomCount = new Map<string, number>();
  recent.forEach((e) => e.symptoms.forEach((s) => symptomCount.set(s, (symptomCount.get(s) ?? 0) + 1)));
  const topSymptoms = [...symptomCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const label = (id: string) => COMMON_SYMPTOMS.find((s) => s.id === id)?.label ?? id;
  const pressures = recent.filter((e) => e.bloodPressure);
  const weights = recent.filter((e) => e.weightKg);
  const pendingCare = applicableCare(data.profile).filter((c) => !data.careDone.includes(c.id) && c.fromWeek <= age.weeks);
  const questions = data.appointments.filter((a) => daysBetween(today, a.date) >= 0 && a.questions);

  return (
    <>
      <div className="no-print row" style={{ marginBottom: 12 }}>
        <button className="btn" onClick={() => window.print()}>🖨️ Imprimir ou salvar PDF</button>
      </div>
      <h1>Resumo para a consulta</h1>
      <section className="card">
        <p style={{ margin: 0 }}>
          <strong>{data.profile.motherName}</strong> · {age.weeks} semanas e {age.days} dias · DUM {formatDateBr(data.profile.lastPeriod)} · DPP{' '}
          {formatDateBr(age.dueDate)}
          {data.profile.rhNegative && ' · Rh negativo'}
        </p>
        <p className="small muted" style={{ margin: 0 }}>Gerado em {formatDateBr(today)} pelo Gestando · últimos {REPORT_DAYS} dias</p>
      </section>

      <section className="card">
        <h2>Sintomas mais registrados</h2>
        {topSymptoms.length === 0 ? <p className="muted">Nenhum registro no período.</p> : (
          <ul>{topSymptoms.map(([id, n]) => <li key={id}>{label(id)}: {n}×</li>)}</ul>
        )}
        {recent.some((e) => e.urgency !== 'nenhuma') && (
          <>
            <h3>Sinais de alerta registrados</h3>
            <ul>
              {recent.filter((e) => e.urgency !== 'nenhuma').map((e) => (
                <li key={e.id}>{formatDateBr(e.date)}: {e.alarms.join(', ')}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card">
        <h2>Pressão e peso</h2>
        {pressures.length === 0 && weights.length === 0 && <p className="muted">Sem medições no período.</p>}
        <ul>
          {pressures.map((e) => <li key={`p${e.id}`}>{formatDateBr(e.date)}: {e.bloodPressure!.systolic}/{e.bloodPressure!.diastolic} mmHg</li>)}
          {weights.map((e) => <li key={`w${e.id}`}>{formatDateBr(e.date)}: {e.weightKg!.toLocaleString('pt-BR')} kg</li>)}
        </ul>
      </section>

      <section className="card">
        <h2>Humor no período</h2>
        <p>{MOODS.map((m) => `${m.emoji} ${recent.filter((e) => e.mood === m.id).length}`).join('   ')}</p>
      </section>

      {pendingCare.length > 0 && (
        <section className="card">
          <h2>Cuidados ainda não marcados como feitos</h2>
          <ul>{pendingCare.map((c) => <li key={c.id}>{c.title}</li>)}</ul>
        </section>
      )}

      {questions.length > 0 && (
        <section className="card">
          <h2>Dúvidas anotadas</h2>
          <ul>{questions.map((a) => <li key={a.id}>{a.questions}</li>)}</ul>
        </section>
      )}
    </>
  );
}
