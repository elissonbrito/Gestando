import { NavLink, Link, Outlet } from 'react-router-dom';
import { PrintFooter, PrintHeader } from '../components/PrintBrand';

const TABS = [
  { to: '/', label: 'Hoje', icon: '🌷', end: true },
  { to: '/semanas', label: 'Semanas', icon: '🗓️' },
  { to: '/cuidados', label: 'Cuidados', icon: '🩺' },
  { to: '/diario', label: 'Diário', icon: '📔' },
  { to: '/enxoval', label: 'Enxoval', icon: '🧸' },
  { to: '/mais', label: 'Mais', icon: '✨' },
];

export function Layout() {
  return (
    <>
      <div className="app">
        <header className="topbar">
          <Link to="/" className="brand" aria-label="Gestando, página inicial">
            <span aria-hidden>🤍</span> Gestando
          </Link>
          <Link to="/ajuda" className="help-button">
            Preciso de ajuda
          </Link>
        </header>
        <PrintHeader />
        <main>
          <Outlet />
        </main>
        <PrintFooter />
      </div>
      <nav className="tabbar" aria-label="Navegação principal">
        <ul>
          {TABS.map((t) => (
            <li key={t.to}>
              <NavLink to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
                <span className="tab-icon" aria-hidden>
                  {t.icon}
                </span>
                {t.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
