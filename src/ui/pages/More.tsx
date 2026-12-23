import { Link } from 'react-router-dom';
import { FamilyIllustration } from '../components/Illustrations';

const ITEMS = [
  { to: '/consultas', emoji: '📅', title: 'Consultas', sub: 'Agenda e dúvidas' },
  { to: '/movimentos', emoji: '👣', title: 'Movimentos', sub: 'Contar chutinhos' },
  { to: '/contracoes', emoji: '⏱️', title: 'Contrações', sub: 'Cronômetro' },
  { to: '/peso', emoji: '⚖️', title: 'Peso', sub: 'Ganho saudável' },
  { to: '/listas', emoji: '🧳', title: 'Listas', sub: 'Mala e plano de parto' },
  { to: '/relatorio', emoji: '🩺', title: 'Relatório', sub: 'Para a consulta' },
  { to: '/ajustes', emoji: '⚙️', title: 'Ajustes', sub: 'Perfil e dados' },
  { to: '/ajuda', emoji: '🚨', title: 'Ajuda agora', sub: 'Sinais de alerta' },
];

export function More() {
  return (
    <>
      <h1>Mais cuidados</h1>
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {ITEMS.map((i) => (
          <Link key={i.to} to={i.to} className="tile">
            <span className="tile-emoji">{i.emoji}</span>
            {i.title}
            <small>{i.sub}</small>
          </Link>
        ))}
      </div>
      <FamilyIllustration title="Família reunida" />
    </>
  );
}
