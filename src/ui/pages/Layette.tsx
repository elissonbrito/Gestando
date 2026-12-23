import { useState } from 'react';
import { filterLayette, layetteProgress, TIERS, type Tier } from '@/domain/layette/layette';
import { LAYETTE_CATEGORIES, LAYETTE_ITEMS, LAYETTE_LIST_ID, SAFE_SLEEP_AVOID, TIER_INFO } from '@/content/layette';
import { useData, useGestando } from '../app/context';

type View = Tier | 'todos';

export function Layette() {
  const { app } = useGestando();
  const { data } = useData((a) => a.getChecklist(LAYETTE_LIST_ID));
  const bought = data ?? [];
  const [view, setView] = useState<View>('todos');
  const [hideBought, setHideBought] = useState(false);

  const progress = layetteProgress(LAYETTE_ITEMS, bought);
  const filter = { tier: view, bought, hideBought };
  const categories = LAYETTE_CATEGORIES.map((c) => ({ ...c, visible: filterLayette(c.items, filter) })).filter(
    (c) => c.visible.length > 0,
  );

  return (
    <>
      <h1>🧸 Enxoval do bebê</h1>
      <p className="muted">
        Uma lista completa para vocês montarem com calma, sem exageros. Comecem pelos essenciais: o resto pode esperar o
        bebê chegar e mostrar do que precisa.
      </p>

      <section className="card" aria-label="Resumo do enxoval">
        <div
          className="progress on-card"
          role="progressbar"
          aria-label={`Enxoval: ${progress.total.done} de ${progress.total.total} itens`}
          aria-valuenow={Math.round(progress.total.ratio * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${progress.total.ratio * 100}%` }} />
        </div>
        <p className="small muted" style={{ marginTop: 6 }}>
          {progress.total.done} de {progress.total.total} itens já garantidos
        </p>
        <div className="layette-summary">
          {TIERS.map((tier) => (
            <div key={tier} className={`layette-stat ${tier}`}>
              <span aria-hidden>{TIER_INFO[tier].emoji}</span>
              <strong>{TIER_INFO[tier].plural}</strong>
              <span>
                {progress[tier].done} de {progress[tier].total}
              </span>
            </div>
          ))}
        </div>
        {progress.essencial.total > 0 && progress.essencial.done === progress.essencial.total && (
          <p className="small" style={{ margin: '10px 0 0' }}>
            🎉 Todo o essencial está garantido. O bebê já tem tudo o que precisa!
          </p>
        )}
      </section>

      <div className="chips tier-filter" role="radiogroup" aria-label="Mostrar itens">
        {(['todos', ...TIERS] as View[]).map((v) => (
          <button
            key={v}
            className="chip"
            role="radio"
            aria-checked={view === v}
            aria-pressed={view === v}
            onClick={() => setView(v)}
          >
            {v === 'todos' ? 'Tudo' : TIER_INFO[v].plural}
          </button>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>{view === 'todos' ? 'Toda a lista, dos essenciais aos mimos.' : TIER_INFO[view].description}</p>
      <label className="check" style={{ margin: '4px 0 16px' }}>
        <input type="checkbox" checked={hideBought} onChange={(e) => setHideBought(e.target.checked)} />
        <span>Esconder o que já compramos</span>
      </label>

      {categories.length === 0 && (
        <section className="card soft center">
          <p style={{ margin: 0 }}>🎉 Tudo desta seleção já foi comprado.</p>
        </section>
      )}

      {categories.map((c) => {
        const done = c.items.filter((i) => bought.includes(i.id)).length;
        return (
          <section key={c.id} className="card">
            <h2>
              <span aria-hidden>{c.emoji}</span> {c.title}{' '}
              <small className="muted" style={{ fontWeight: 600 }}>
                {done}/{c.items.length}
              </small>
            </h2>
            {c.tip && <p className="small muted">{c.tip}</p>}
            {c.id === 'cama' && (
              <aside className="card soft safe-sleep" role="note" aria-label="Sono seguro">
                <strong>🛑 O berço não precisa de:</strong>
                <ul>
                  {SAFE_SLEEP_AVOID.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <span className="small muted">Eles aumentam o risco de sufocamento e de morte súbita do bebê.</span>
              </aside>
            )}
            <ul className="list">
              {c.visible.map((item) => {
                const checked = bought.includes(item.id);
                return (
                  <li key={item.id}>
                    <label className={`check ${checked ? 'done' : ''}`} style={{ marginBottom: 0 }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => void app.toggleChecklistItem(LAYETTE_LIST_ID, item.id)}
                      />
                      <span className="layette-item">
                        <span>{item.label}</span>
                        <span className="layette-meta">
                          <span className={`tag ${item.tier}`}>{TIER_INFO[item.tier].label}</span>
                          {item.qty && item.qty !== '1' && <span className="small muted">Qtd.: {item.qty}</span>}
                        </span>
                        {item.note && <span className="small muted">{item.note}</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="small muted center">
        Orientações baseadas na Sociedade Brasileira de Pediatria, no Ministério da Saúde e nas regras do Inmetro e do Código de
        Trânsito. Na dúvida, conversem com o pediatra.
      </p>
    </>
  );
}
