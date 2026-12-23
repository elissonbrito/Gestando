import { useState } from 'react';
import type { CareItem } from '@/content/care';

const KIND_LABEL: Record<CareItem['kind'], string> = {
  exame: 'Exame',
  vacina: 'Vacina',
  consulta: 'Consulta',
  cuidado: 'Cuidado',
};

interface Props {
  item: CareItem;
  done: boolean;
  onToggle: (id: string) => void;
  note?: string;
}

export function CareItemRow({ item, done, onToggle, note }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <label className={`check ${done ? 'done' : ''}`} style={{ flex: 1, marginBottom: 0 }}>
          <input type="checkbox" checked={done} onChange={() => onToggle(item.id)} />
          <span>
            <span className={`tag ${item.kind}`}>{KIND_LABEL[item.kind]}</span>{' '}
            {item.title}
            <br />
            <span className="small muted" style={{ fontWeight: 600 }}>
              {note ?? `Entre ${item.fromWeek} e ${item.toWeek} semanas`}
            </span>
          </span>
        </label>
        <button
          type="button"
          className="btn ghost small"
          aria-expanded={open}
          aria-label={`${open ? 'Esconder' : 'Ver'} detalhes: ${item.title}`}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Menos' : 'Por quê?'}
        </button>
      </div>
      {open && (
        <div className="small" style={{ margin: '8px 0 0 34px' }}>
          <p>{item.description}</p>
          <p className="muted" style={{ margin: 0 }}>
            💡 {item.why}
          </p>
        </div>
      )}
    </li>
  );
}
