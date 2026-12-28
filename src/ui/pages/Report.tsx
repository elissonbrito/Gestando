import type { PdfDocument } from '@/application/pdfDocument';
import { applicableCare } from '@/application/overview';
import { MOODS } from '@/content/care';
import { gestationalAgeOn } from '@/domain/pregnancy/gestationalAge';
import { daysBetween, formatDateBr } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';
import { labelOf } from '../components/entryLabels';
import { ExportPdfButton } from '../components/ExportPdfButton';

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
  const measures = recent.filter((e) => e.bloodPressure || e.weightKg);
  const moods = MOODS.map((m) => ({ ...m, count: recent.filter((e) => e.mood === m.id).length })).filter((m) => m.count > 0);
  const pendingCare = applicableCare(data.profile).filter((c) => !data.careDone.includes(c.id) && c.fromWeek <= age.weeks);
  const questions = data.appointments.filter((a) => daysBetween(today, a.date) >= 0 && a.questions);
  const alerts = recent.filter((e) => e.urgency !== 'nenhuma');

  const none = (text: string) => ({ type: 'text' as const, text, muted: true });
  const pdf: PdfDocument = {
    fileName: `Gestando - Resumo para a consulta - ${today}`,
    title: 'Resumo para a consulta',
    generatedOn: formatDateBr(today),
    intro: [
      { type: 'subtitle', text: data.profile.motherName },
      {
        type: 'text',
        text: `${age.weeks} semanas e ${age.days} dias · DUM ${formatDateBr(data.profile.lastPeriod)} · DPP ${formatDateBr(age.dueDate)}${data.profile.rhNegative ? ' · Rh negativo' : ''}`,
      },
      none(`Registros dos últimos ${REPORT_DAYS} dias`),
    ],
    sections: [
      {
        title: 'Sintomas mais registrados',
        blocks: [
          topSymptoms.length === 0
            ? none('Nenhum registro no período.')
            : { type: 'bullets', items: topSymptoms.map(([id, n]) => `${labelOf(id)}: ${n}×`) },
        ],
      },
      ...(alerts.length > 0
        ? [{
            title: 'Sinais de alerta registrados',
            blocks: [{ type: 'bullets' as const, items: alerts.map((e) => `${formatDateBr(e.date)}: ${e.alarms.map(labelOf).join(', ')}`) }],
          }]
        : []),
      {
        title: 'Pressão e peso',
        blocks: [
          measures.length === 0
            ? none('Sem medições no período.')
            : {
                type: 'table',
                head: ['Data', 'Pressão', 'Peso'],
                rows: measures.map((e) => [
                  formatDateBr(e.date),
                  e.bloodPressure ? `${e.bloodPressure.systolic}/${e.bloodPressure.diastolic} mmHg` : '–',
                  e.weightKg ? `${e.weightKg.toLocaleString('pt-BR')} kg` : '–',
                ]),
              },
        ],
      },
      {
        title: 'Humor no período',
        blocks: [moods.length === 0 ? none('Nenhum registro no período.') : { type: 'text', text: moods.map((m) => `${m.label}: ${m.count}×`).join(' · ') }],
      },
      ...(pendingCare.length > 0
        ? [{ title: 'Cuidados ainda não marcados como feitos', blocks: [{ type: 'bullets' as const, items: pendingCare.map((c) => c.title) }] }]
        : []),
      ...(questions.length > 0
        ? [{ title: 'Dúvidas anotadas', blocks: [{ type: 'bullets' as const, items: questions.flatMap((a) => a.questions!.split('\n')).filter((q) => q.trim()) }] }]
        : []),
    ],
  };

  return (
    <>
      <h1>Resumo para a consulta</h1>
      <ExportPdfButton content={pdf} />
      <section className="card">
        <p style={{ margin: 0 }}>
          <strong>{data.profile.motherName}</strong> · {age.weeks} semanas e {age.days} dias · DUM {formatDateBr(data.profile.lastPeriod)} · DPP{' '}
          {formatDateBr(age.dueDate)}
          {data.profile.rhNegative && ' · Rh negativo'}
        </p>
        <p className="small muted" style={{ margin: 0 }}>Registros dos últimos {REPORT_DAYS} dias</p>
      </section>

      <section className="card">
        <h2>Sintomas mais registrados</h2>
        {topSymptoms.length === 0 ? <p className="muted">Nenhum registro no período.</p> : (
          <ul>{topSymptoms.map(([id, n]) => <li key={id}>{labelOf(id)}: {n}×</li>)}</ul>
        )}
        {recent.some((e) => e.urgency !== 'nenhuma') && (
          <>
            <h3>Sinais de alerta registrados</h3>
            <ul>
              {recent.filter((e) => e.urgency !== 'nenhuma').map((e) => (
                <li key={e.id}>{formatDateBr(e.date)}: {e.alarms.map(labelOf).join(', ')}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card">
        <h2>Pressão e peso</h2>
        {measures.length === 0 ? <p className="muted">Sem medições no período.</p> : (
          <table className="report-table">
            <thead>
              <tr><th scope="col">Data</th><th scope="col">Pressão</th><th scope="col">Peso</th></tr>
            </thead>
            <tbody>
              {measures.map((e) => (
                <tr key={e.id}>
                  <td>{formatDateBr(e.date)}</td>
                  <td>{e.bloodPressure ? `${e.bloodPressure.systolic}/${e.bloodPressure.diastolic} mmHg` : '–'}</td>
                  <td>{e.weightKg ? `${e.weightKg.toLocaleString('pt-BR')} kg` : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h2>Humor no período</h2>
        {moods.length === 0 ? <p className="muted">Nenhum registro no período.</p> : (
          <p>{moods.map((m) => `${m.emoji} ${m.label}: ${m.count}×`).join(' · ')}</p>
        )}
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
          <ul>{questions.map((a) => <li key={a.id} style={{ whiteSpace: 'pre-line' }}>{a.questions}</li>)}</ul>
        </section>
      )}
    </>
  );
}
