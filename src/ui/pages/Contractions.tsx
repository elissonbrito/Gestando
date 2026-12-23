import { analyzeContractions, type ContractionAdvice } from '@/domain/contractions/contractions';
import { useData, useGestando, useTicker } from '../app/context';

const ADVICE: Record<ContractionAdvice, { cls: string; title: string; text: string }> = {
  registre: { cls: 'soft', title: 'Toque no círculo quando a contração começar', text: 'E toque de novo quando ela terminar. A gente faz as contas.' },
  observe: { cls: 'sage', title: 'Ainda sem ritmo de trabalho de parto', text: 'Descanse, beba água, tome um banho morno. Contrações irregulares são comuns no fim da gestação.' },
  prepare: { cls: 'sun', title: 'As contrações estão ficando regulares', text: 'Se o padrão continuar por 1 hora, é hora de ir. Já deixe a mala e o transporte prontos.' },
  maternidade: { cls: 'danger', title: 'Hora de ir para a maternidade 💛', text: 'Contrações a cada 5 minutos ou menos, durando cerca de 1 minuto, há 1 hora. Vá com calma e segurança.' },
};

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

export function Contractions() {
  const { app, clock } = useGestando();
  const { data } = useData((a) => a.getContractions());
  const running = data?.runningSince !== undefined;
  useTicker(1000, running);
  if (!data) return null;

  const now = clock.now();
  const analysis = analyzeContractions(data.contractions, now);
  const advice = ADVICE[analysis.advice];
  const recent = [...data.contractions].reverse().slice(0, 12);

  return (
    <>
      <h1>Contrações</h1>
      <button
        className={`big-counter ${running ? 'running' : ''}`}
        onClick={() => void app.toggleContraction()}
        aria-label={running ? 'Terminar contração' : 'Começar contração'}
      >
        <span>
          <span className="num">{running ? fmt((now - data.runningSince!) / 1000) : '▶'}</span>
          {running ? 'Toque quando passar' : 'Começou'}
        </span>
      </button>

      <div className={`card ${advice.cls}`} role="status" aria-live="polite">
        <h2>{advice.title}</h2>
        <p style={{ margin: 0 }}>{advice.text}</p>
      </div>

      {analysis.countLastHour > 0 && (
        <div className="stats" style={{ marginBottom: 16 }}>
          <div className="stat"><strong>{analysis.countLastHour}</strong>na última hora</div>
          <div className="stat"><strong>{fmt(analysis.averageDurationSec)}</strong>duração média</div>
          <div className="stat"><strong>{analysis.averageIntervalMin || '-'} min</strong>intervalo médio</div>
        </div>
      )}

      <div className="card danger small">
        <strong>Vá direto para a maternidade se:</strong> a bolsa romper, houver sangramento, febre ou o bebê mexer menos, mesmo sem contrações.
      </div>

      {recent.length > 0 && (
        <section className="card">
          <h2>Registro</h2>
          <ul className="list small">
            {recent.map((c, i) => {
              const prev = data.contractions[data.contractions.length - 2 - i];
              return (
                <li key={c.start}>
                  {new Date(c.start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · durou{' '}
                  <strong>{fmt((c.end - c.start) / 1000)}</strong>
                  {prev && <> · intervalo de {Math.round((c.start - prev.start) / 60000)} min</>}
                </li>
              );
            })}
          </ul>
          <button className="btn ghost small" onClick={() => void app.resetContractions()}>
            Zerar registro
          </button>
        </section>
      )}
    </>
  );
}
