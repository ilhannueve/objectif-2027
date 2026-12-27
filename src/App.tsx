import { HashRouter, Route, Routes } from 'react-router-dom';
import { Journee } from './pages/Journee';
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
import { Partiels } from './pages/Partiels';
import { Entrainement } from './pages/Entrainement';
import { Aptitude } from './pages/Aptitude';
import { Redactions } from './pages/Redactions';
import { Bibliotheque } from './pages/Bibliotheque';
import { Matieres, MatiereDetail } from './pages/Matieres';
import { Dossiers, DossierDetail, Ressources } from './pages/Dossiers';
import { Prepa } from './pages/Prepa';
import { Masters, MasterFiche } from './pages/Masters';
import { MastersProvider } from './state/masters';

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
        <Route path="/partiels" element={<Partiels />} />
        <Route path="/entrainement" element={<Entrainement />} />
        <Route path="/aptitude" element={<Aptitude />} />
        <Route path="/redactions" element={<Redactions />} />
        <Route path="/bibliotheque" element={<Bibliotheque />} />
        <Route path="/matieres" element={<Matieres />} />
        <Route path="/matieres/:id" element={<MatiereDetail />} />
        <Route path="/dossiers" element={<Dossiers />} />
        <Route path="/dossiers/:id" element={<DossierDetail />} />
        <Route path="/ressources" element={<Ressources />} />
        <Route path="/prepa/:track" element={<Prepa />} />
        <Route path="/journee" element={<Journee />} />
        <Route path="/masters" element={<Masters />} />
        <Route path="/masters/fiche/:id" element={<MasterFiche />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <StoreProvider>
      <MastersProvider>
        <HashRouter>
          <Routed />
        </HashRouter>
      </MastersProvider>
    </StoreProvider>
  );
}
