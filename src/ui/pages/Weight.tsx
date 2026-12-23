import { useState } from 'react';
import { bodyMassIndex, weightGainGuidance } from '@/domain/journal/weightGain';
import { gestationalAgeOn } from '@/domain/pregnancy/gestationalAge';
import { formatDateLong } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';

const STATUS_TEXT = {
  dentro: { cls: 'sage', text: 'O ganho de peso está dentro do esperado para a fase. 🌿' },
  abaixo: { cls: 'sun', text: 'O ganho está um pouco abaixo do esperado. Vale conversar com a equipe sobre a alimentação.' },
  acima: { cls: 'sun', text: 'O ganho está um pouco acima do esperado. Sem culpa: converse com a equipe sobre ajustes leves.' },
} as const;

export function Weight() {
  const { app, clock } = useGestando();
  const { data } = useData(async (a) => ({ profile: await a.getProfile(), entries: await a.listJournal() }));
  const [pre, setPre] = useState('');
  const [height, setHeight] = useState('');
  if (!data?.profile) return null;
  const { profile } = data;

  const weights = data.entries.filter((e) => e.weightKg);
  const current = weights[0]?.weightKg;
  const age = gestationalAgeOn(profile.lastPeriod, clock.today());
  const guidance =
    profile.preWeightKg && profile.heightCm && current
      ? weightGainGuidance({
          preBmi: bodyMassIndex(profile.preWeightKg, profile.heightCm),
          preWeightKg: profile.preWeightKg,
          currentWeightKg: current,
          completedWeeks: age.weeks,
        })
      : undefined;

  return (
    <>
      <h1>Peso</h1>
      <p className="muted">Cada corpo é único. O acompanhamento serve para cuidar, nunca para cobrar.</p>

      {!profile.preWeightKg || !profile.heightCm ? (
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            void app.saveProfile({ ...profile, preWeightKg: Number(pre.replace(',', '.')), heightCm: Number(height) });
          }}
        >
          <h2>Antes de começar</h2>
          <div className="row">
            <div className="field">
              <label htmlFor="pre">Peso antes da gestação (kg)</label>
              <input id="pre" type="number" step="0.1" inputMode="decimal" required value={pre} onChange={(e) => setPre(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="altura">Altura (cm)</label>
              <input id="altura" type="number" inputMode="numeric" required value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>
          </div>
          <button className="btn block" type="submit">Salvar</button>
        </form>
      ) : (
        <section className="card">
          <p className="eyebrow">Faixa recomendada para a gestação toda</p>
          {guidance ? (
            <>
              <h2>
                {guidance.totalRangeKg[0].toLocaleString('pt-BR')} a {guidance.totalRangeKg[1].toLocaleString('pt-BR')} kg
              </h2>
              <p className="small">
                Até agora: <strong>{guidance.gainedKg.toLocaleString('pt-BR')} kg</strong> (esperado para {age.weeks} semanas:{' '}
                {guidance.expectedSoFarKg[0].toLocaleString('pt-BR')} a {guidance.expectedSoFarKg[1].toLocaleString('pt-BR')} kg)
              </p>
              <div className={`card ${STATUS_TEXT[guidance.status].cls}`} style={{ marginBottom: 0 }}>
                {STATUS_TEXT[guidance.status].text}
              </div>
            </>
          ) : (
            <p className="muted" style={{ margin: 0 }}>Registre o peso no Diário para ver a evolução.</p>
          )}
        </section>
      )}

      {weights.length > 0 && (
        <section className="card">
          <h2>Registros</h2>
          <ul className="list small">
            {weights.map((e) => (
              <li key={e.id}>
                {formatDateLong(e.date)} · <strong>{e.weightKg!.toLocaleString('pt-BR')} kg</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="small muted">Referência: faixas do Institute of Medicine (2009), usadas pelo Ministério da Saúde.</p>
    </>
  );
}
