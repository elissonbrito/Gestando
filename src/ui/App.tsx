import { Navigate, Route, Routes } from 'react-router-dom';
import { useData } from './app/context';
import { Layout } from './app/Layout';
import { Appointments } from './pages/Appointments';
import { Care } from './pages/Care';
import { Contractions } from './pages/Contractions';
import { Help } from './pages/Help';
import { Journal } from './pages/Journal';
import { Kicks } from './pages/Kicks';
import { Layette } from './pages/Layette';
import { ChecklistPage, ListsIndex } from './pages/Lists';
import { More } from './pages/More';
import { Onboarding } from './pages/Onboarding';
import { Report } from './pages/Report';
import { Settings } from './pages/Settings';
import { Today } from './pages/Today';
import { Weeks } from './pages/Weeks';
import { Weight } from './pages/Weight';

export function App() {
  const { data: profile, loading } = useData((a) => a.getProfile());
  if (loading) return <p className="center muted" style={{ marginTop: '40vh' }}>Preparando tudo com carinho…</p>;

  if (!profile) {
    return (
      <div className="app" style={{ paddingTop: 24 }}>
        <Routes>
          <Route path="/ajuda" element={<Help />} />
          <Route path="*" element={<Onboarding />} />
        </Routes>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Today />} />
        <Route path="semanas" element={<Weeks />} />
        <Route path="semanas/:week" element={<Weeks />} />
        <Route path="cuidados" element={<Care />} />
        <Route path="diario" element={<Journal />} />
        <Route path="mais" element={<More />} />
        <Route path="consultas" element={<Appointments />} />
        <Route path="contracoes" element={<Contractions />} />
        <Route path="movimentos" element={<Kicks />} />
        <Route path="peso" element={<Weight />} />
        <Route path="enxoval" element={<Layette />} />
        <Route path="listas" element={<ListsIndex />} />
        <Route path="listas/:id" element={<ChecklistPage />} />
        <Route path="relatorio" element={<Report />} />
        <Route path="ajustes" element={<Settings />} />
        <Route path="ajuda" element={<Help />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
