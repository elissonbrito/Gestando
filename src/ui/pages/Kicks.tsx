import { evaluateKickSession, KICK_GOAL } from '@/domain/kicks/kickCounter';
import { useData, useGestando, useTicker } from '../app/context';

export function Kicks() {
  const { app, clock } = useGestando();
  const { data: sessions } = useData((a) => a.listKickSessions());
  const active = sessions?.find((s) => !s.finishedAt);
  useTicker(30_000, !!active);
  if (!sessions) return null;

  const evaluation = active ? evaluateKickSession({ startedAt: active.startedAt, kicks: active.kicks, now: clock.now() }) : undefined;
  const history = sessions.filter((s) => s.finishedAt).slice(0, 8);

  return (
    <>
      <h1>Movimentos do bebê</h1>
      <p className="muted">
        A partir de 28 semanas, escolha um momento em que o bebê costuma estar ativo (geralmente depois de comer), deite de lado e
        conte cada movimento: chute, giro ou empurrão.
      </p>

      {!active ? (
        <button className="btn block" onClick={() => void app.startKickSession()}>
          👣 Começar a contar
        </button>
      ) : (
        <>
          <button className="big-counter" onClick={() => void app.addKick(active.id)} aria-label="Registrar movimento">
            <span>
              <span className="num">{active.kicks.length}</span>
              de {KICK_GOAL} · toque a cada movimento
            </span>
          </button>
          {evaluation?.status === 'ok' && (
            <div className="card sage" role="status">
              <h2>Que bebê animado! 💚</h2>
              <p style={{ margin: 0 }}>{KICK_GOAL} movimentos em {evaluation.minutesToTen} minutos. Tudo certo por aqui.</p>
            </div>
          )}
          {evaluation?.status === 'procure-atendimento' && (
            <div className="card danger" role="alert">
              <h2>Procure atendimento</h2>
              <p style={{ margin: 0 }}>Menos de {KICK_GOAL} movimentos em 2 horas. Vá à maternidade para avaliar o bebê. Não espere até amanhã.</p>
            </div>
          )}
          {evaluation?.status === 'contando' && (
            <p className="center muted">Faltam {evaluation.remaining}. Sem pressa, você tem até 2 horas.</p>
          )}
          <button className="btn ghost block" onClick={() => void app.finishKickSession(active.id)}>
            Encerrar contagem
          </button>
        </>
      )}

      {history.length > 0 && (
        <section className="card" style={{ marginTop: 16 }}>
          <h2>Contagens anteriores</h2>
          <ul className="list small">
            {history.map((s) => {
              const ev = evaluateKickSession({ startedAt: s.startedAt, kicks: s.kicks, now: s.finishedAt! });
              return (
                <li key={s.id}>
                  {new Date(s.startedAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} ·{' '}
                  <strong>{s.kicks.length} movimentos</strong>
                  {ev.minutesToTen !== undefined && ` · 10 em ${ev.minutesToTen} min`}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
