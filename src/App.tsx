import { HashRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './state/store';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Parcours } from './pages/Parcours';
import { Reader } from './pages/Reader';
import { Revisions } from './pages/Revisions';
import { ProgressionPage } from './pages/Progression';
import { Planning } from './pages/Planning';
import { Chronos } from './pages/Chronos';
import { Carnet } from './pages/Carnet';
import { Calendrier } from './pages/Calendrier';
import { Professeur } from './pages/Professeur';
import { Reglages } from './pages/Reglages';

function Routed() {
  const { loaded } = useStore();
  if (!loaded) return <div className="flex min-h-screen items-center justify-center text-ink-soft">Chargement…</div>;
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/parcours" element={<Parcours />} />
        <Route path="/seance/:id" element={<Reader />} />
        <Route path="/revisions" element={<Revisions />} />
        <Route path="/progression" element={<ProgressionPage />} />
        <Route path="/planning" element={<Planning />} />
        <Route path="/chronos" element={<Chronos />} />
        <Route path="/carnet" element={<Carnet />} />
        <Route path="/calendrier" element={<Calendrier />} />
        <Route path="/professeur" element={<Professeur />} />
        <Route path="/reglages" element={<Reglages />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routed />
      </HashRouter>
    </StoreProvider>
  );
}
