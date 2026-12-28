import { Link, useParams } from 'react-router-dom';
import { checklistProgress } from '@/domain/checklist/checklist';
import { CHECKLISTS, allItemIds, checklistById } from '@/content/checklists';
import { formatDateBr } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';
import { ExportPdfButton } from '../components/ExportPdfButton';

export function ListsIndex() {
  const { data } = useData(async (a) => Object.fromEntries(await Promise.all(CHECKLISTS.map(async (c) => [c.id, await a.getChecklist(c.id)] as const))));
  return (
    <>
      <h1>Listas</h1>
      <div className="stack">
        {CHECKLISTS.map((c) => {
          const p = checklistProgress(allItemIds(c), data?.[c.id] ?? []);
          return (
            <Link key={c.id} to={`/listas/${c.id}`} className="tile">
              <span className="tile-emoji">{c.emoji}</span>
              {c.title}
              <small>{p.done} de {p.total} itens</small>
            </Link>
          );
        })}
        <Link to="/enxoval" className="tile">
          <span className="tile-emoji">🧸</span>
          Enxoval completo
          <small>Essencial, opcional e luxo</small>
        </Link>
      </div>
    </>
  );
}

export function ChecklistPage() {
  const { id = '' } = useParams();
  const { app, clock } = useGestando();
  const list = checklistById(id);
  const { data: done } = useData((a) => a.getChecklist(id));
  if (!list) return <p>Lista não encontrada.</p>;
  const p = checklistProgress(allItemIds(list), done ?? []);

  return (
    <>
      <Link to="/listas" className="small no-print">← Listas</Link>
      <h1>{list.emoji} {list.title}</h1>
      <p className="muted">{list.intro}</p>
      <div className="progress" role="progressbar" aria-label={`Progresso: ${p.done} de ${p.total}`} aria-valuenow={Math.round(p.ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${p.ratio * 100}%` }} />
      </div>
      <p className="small muted">{p.done} de {p.total} prontos</p>
      {list.groups.map((g) => (
        <section key={g.title} className="card">
          <h2>{g.title}</h2>
          <ul className="list">
            {g.items.map((item) => {
              const checked = done?.includes(item.id) ?? false;
              return (
                <li key={item.id}>
                  <label className={`check ${checked ? 'done' : ''}`} style={{ marginBottom: 0 }}>
                    <input type="checkbox" checked={checked} onChange={() => void app.toggleChecklistItem(list.id, item.id)} />
                    <span>{item.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {list.id === 'plano-parto' && (
        <ExportPdfButton
          className="ghost"
          content={{
            fileName: `Gestando - ${list.title}`,
            title: list.title,
            generatedOn: formatDateBr(clock.today()),
            intro: [{ type: 'text', text: list.intro, muted: true }],
            sections: list.groups.map((g) => ({
              title: g.title,
              blocks: [{ type: 'checks', items: g.items.map((i) => ({ label: i.label, checked: done?.includes(i.id) ?? false })) }],
            })),
          }}
        />
      )}
    </>
  );
}
