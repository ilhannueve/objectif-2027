import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMasters } from '../state/masters';
import { BUILTIN_MASTERS } from '../content/masters';
import { Button, Card, Empty, Modal, cx } from '../components/ui';
import { CampaignTag, FavButton, FicheBody, FormationCard, Icon, StateTag, UrgencyTag, fichePath } from '../components/MastersUI';
import {
  CAMPAIGN_LABELS,
  ECHEANCE_LABELS,
  EMPTY_FILTERS,
  SUIVI_LABELS,
  SUIVI_STATUTS,
  applyImport,
  calendarOf,
  campaignState,
  compareRows,
  exportPerso,
  filterOptions,
  frDay,
  matches,
  nextDeadline,
  previewImport,
  previewRestore,
  sortFormations,
  upcomingForFavorites,
  urgencyOf,
  type CampaignState,
  type Filters,
  type ImportPreview,
  type Profil,
  type RestorePreview,
  type SortKey,
  type SuiviStatut,
} from '../core/masters';
import { readFileText, shareOrDownload } from '../core/io';
import { formatDateFr } from '../core/dates';

type Vue = 'recherche' | 'calendrier' | 'dossiers' | 'donnees';
const VUES: { v: Vue; label: string; icon: string }[] = [
  { v: 'recherche', label: 'Rechercher', icon: 'search' },
  { v: 'calendrier', label: 'Calendrier', icon: 'calendar' },
  { v: 'dossiers', label: 'Mes dossiers', icon: 'folder' },
  { v: 'donnees', label: 'Données', icon: 'data' },
];

const FILTER_KEYS = Object.keys(EMPTY_FILTERS) as (keyof Filters)[];

function readFilters(sp: URLSearchParams): Filters {
  const f: Record<string, unknown> = { ...EMPTY_FILTERS };
  for (const k of FILTER_KEYS) {
    const v = sp.get(k);
    if (v === null) continue;
    f[k] = k === 'favoris' ? v === '1' : v;
  }
  return f as unknown as Filters;
}

function useWide() {
  const q = '(min-width: 1100px)';
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = () => setWide(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  return wide;
}

export function Masters() {
  const [sp, setSp] = useSearchParams();
  const vue = (sp.get('vue') as Vue) || 'recherche';
  const { perso } = useMasters();
  const setVue = (v: Vue) => {
    const n = new URLSearchParams(sp);
    if (v === 'recherche') n.delete('vue');
    else n.set('vue', v);
    n.delete('sel');
    setSp(n, { replace: true });
  };
  return (
    <div className="space-y-5 pb-8 pt-2">
      <header className="space-y-1">
        <div className="text-sm font-semibold uppercase tracking-wide text-ink-soft dark:text-slate-400">Candidatures</div>
        <h1 className="h1">Masters et IAE</h1>
        <p className="text-[15px] text-ink-soft dark:text-slate-300">
          Campagne 2027 · dernier import : {perso.dernierImport ? formatDateFr(perso.dernierImport, { day: 'numeric', month: 'long', year: 'numeric' }) : `catalogue intégré (${frDay(BUILTIN_MASTERS.exporteLe!)})`}
        </p>
      </header>
      <nav aria-label="Sections Masters et IAE" className="flex flex-wrap gap-1 rounded-xl bg-paper-soft p-1 ring-1 ring-line dark:bg-white/5 dark:ring-white/10">
        {VUES.map((x) => (
          <button key={x.v} onClick={() => setVue(x.v)} aria-current={vue === x.v ? 'page' : undefined} className={cx('inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-3 text-[15px] font-semibold', vue === x.v ? 'bg-white text-brand-deep shadow-sm dark:bg-white/15 dark:text-white' : 'text-ink-soft dark:text-slate-300')}>
            <Icon name={x.icon} />
            {x.label}
          </button>
        ))}
      </nav>
      {vue === 'recherche' && <Recherche />}
      {vue === 'calendrier' && <Calendrier />}
      {vue === 'dossiers' && <MesDossiers />}
      {vue === 'donnees' && <Donnees />}
    </div>
  );
}

// ---------------------------------------------------------------------------

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select className="input mt-1 min-h-[44px]" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Tous</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function Recherche() {
  const { formations, perso, today } = useMasters();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const wide = useWide();
  const flt = readFilters(sp);
  const sort = (sp.get('tri') as SortKey) || 'echeance';
  const sel = sp.get('sel');
  const opts = useMemo(() => filterOptions(formations), [formations]);
  const results = useMemo(() => sortFormations(formations.filter((f) => matches(f, flt, perso, today)), sort, today), [formations, flt, perso, today, sort]);
  const active = FILTER_KEYS.filter((k) => k !== 'q' && flt[k]).length;
  const [panel, setPanel] = useState(active > 0);
  const selected = sel ? formations.find((f) => f.id === sel) : undefined;

  const set = (patch: Record<string, string | boolean | undefined>) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) {
      if (v === '' || v === false || v === undefined || (k === 'tri' && v === 'echeance')) n.delete(k);
      else n.set(k, v === true ? '1' : String(v));
    }
    setSp(n, { replace: true });
  };
  const clear = () => {
    const n = new URLSearchParams();
    if (sp.get('tri')) n.set('tri', sp.get('tri')!);
    setSp(n, { replace: true });
  };
  const shortcut = (patch: Partial<Filters>) => {
    const on = Object.entries(patch).every(([k, v]) => flt[k as keyof Filters] === v);
    set(Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, on ? (typeof v === 'boolean' ? false : '') : v])));
  };
  const isOn = (patch: Partial<Filters>) => Object.entries(patch).every(([k, v]) => flt[k as keyof Filters] === v);
  const SHORTCUTS: [string, Partial<Filters>][] = [
    ['M2 externes', { annee: 'M2', externe: 'ouvert' }],
    ['En alternance', { alternance: 'oui' }],
    ['Occitanie', { region: 'Occitanie' }],
    ['Mes favoris', { favoris: true }],
  ];
  const controlees = formations.filter((f) => f.statutFiche === 'controlee').length;

  // Retour d'une fiche : position de lecture conservée
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const y = Number(sessionStorage.getItem('masters:scroll') || 0);
    if (y) window.scrollTo(0, y);
    return () => {
      try { sessionStorage.setItem('masters:scroll', String(window.scrollY)); } catch { /* ignore */ }
    };
  }, []);

  const open = (id: string) => {
    if (wide) set({ sel: id });
    else nav(fichePath(id));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <label htmlFor="masters-q" className="sr-only">Rechercher un master, une ville, un IAE</label>
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input id="masters-q" type="search" className="input min-h-[48px] !pl-10 text-base" placeholder="Rechercher un master, une ville, un IAE" value={flt.q} onChange={(e) => set({ q: e.target.value })} enterKeyHint="search" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Raccourcis de filtre">
          {SHORTCUTS.map(([l, p]) => (
            <button key={l} onClick={() => shortcut(p)} aria-pressed={isOn(p)} className={cx('inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold ring-1', isOn(p) ? 'bg-brand text-white ring-brand' : 'bg-white text-ink ring-line dark:bg-white/5 dark:text-slate-100 dark:ring-white/15')}>
              {isOn(p) && <Icon name="check" className="h-4 w-4" />}
              {l}
            </button>
          ))}
          <button onClick={() => setPanel((x) => !x)} aria-expanded={panel} aria-controls="masters-filtres" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold text-ink ring-1 ring-line dark:text-slate-100 dark:ring-white/15">
            <Icon name="filter" className="h-4 w-4" />Filtres{active ? ` (${active})` : ''}
          </button>
        </div>
        {panel && (
          <div id="masters-filtres" className="card grid gap-3 !p-4 sm:grid-cols-2 lg:grid-cols-3">
            <Select label="Région" value={flt.region} onChange={(v) => set({ region: v })} options={opts.regions.map((x) => ({ value: x, label: x }))} />
            <Select label="Ville" value={flt.ville} onChange={(v) => set({ ville: v })} options={opts.villes.map((x) => ({ value: x, label: x }))} />
            <Select label="École ou université" value={flt.ecole} onChange={(v) => set({ ecole: v })} options={opts.ecoles.map((x) => ({ value: x, label: x }))} />
            <Select label="Discipline" value={flt.discipline} onChange={(v) => set({ discipline: v })} options={opts.disciplines.map((x) => ({ value: x, label: x }))} />
            <Select label="Année d’entrée" value={flt.annee} onChange={(v) => set({ annee: v as Filters['annee'] })} options={[{ value: 'M1', label: 'M1' }, { value: 'M2', label: 'M2' }, { value: 'autre', label: 'Autre (AST, IEP…)' }]} />
            <Select label="Entrée externe" value={flt.externe} onChange={(v) => set({ externe: v as Filters['externe'] })} options={[{ value: 'ouvert', label: 'Ouverte (confirmée)' }]} />
            <Select label="Alternance" value={flt.alternance} onChange={(v) => set({ alternance: v as Filters['alternance'] })} options={[{ value: 'oui', label: 'Confirmée pour l’année d’entrée' }]} />
            <Select label="Tests" value={flt.test} onChange={(v) => set({ test: v as Filters['test'] })} options={[{ value: 'test-exige', label: 'Avec un test exigé' }, { value: 'sans-test-exige', label: 'Sans test exigé connu' }]} />
            <Select label="Coût" value={flt.coutConnu} onChange={(v) => set({ coutConnu: v as Filters['coutConnu'] })} options={[{ value: 'oui', label: 'Frais connus' }]} />
            <Select label="État de ma candidature" value={flt.suivi} onChange={(v) => set({ suivi: v as Filters['suivi'] })} options={[{ value: 'non-suivi', label: 'Pas encore suivie' }, ...SUIVI_STATUTS.map((s) => ({ value: s, label: SUIVI_LABELS[s] }))]} />
            <Select label="Échéance" value={flt.campagne} onChange={(v) => set({ campagne: v as CampaignState | '' })} options={(['ouverte', 'a-venir', 'close', 'inconnu'] as CampaignState[]).map((s) => ({ value: s, label: CAMPAIGN_LABELS[s] }))} />
            <div className="flex items-end"><Button variant="outline" className="w-full" onClick={clear} disabled={!active && !flt.q}>Effacer les filtres</Button></div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[15px] font-semibold" aria-live="polite">{results.length} résultat{results.length > 1 ? 's' : ''} sur {formations.length} fiche{formations.length > 1 ? 's' : ''}</p>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Trier par
          <select className="input min-h-[44px] !w-auto" value={sort} onChange={(e) => set({ tri: e.target.value as SortKey })}>
            <option value="echeance">Prochaine échéance</option>
            <option value="nom">Nom</option>
          </select>
        </label>
      </div>
      <p className="text-sm text-ink-soft dark:text-slate-400">{controlees} fiche(s) contrôlée(s), {formations.length - controlees} à compléter. Ce catalogue se construit par imports successifs : ce n’est pas un recensement national.</p>

      <div className={cx(selected && wide && 'grid grid-cols-[minmax(320px,420px)_1fr] gap-6')}>
        <div ref={listRef} className="space-y-3">
          {results.map((f) => <FormationCard key={f.id} f={f} selected={selected?.id === f.id} onOpen={() => open(f.id)} />)}
          {!results.length && (
            <Empty>
              <p className="mb-3">Aucune formation ne correspond à ces critères.</p>
              <Button onClick={clear}>Effacer les filtres</Button>
            </Empty>
          )}
        </div>
        {selected && wide && (
          <aside aria-label="Détail de la formation" className="card sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto !p-6">
            <div className="mb-2 flex justify-end"><button className="min-h-[44px] rounded-lg px-3 text-sm font-semibold text-ink-soft hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => set({ sel: '' })}>Fermer le détail</button></div>
            <div className="max-w-[70ch]"><FicheBody f={selected} headingLevel={2} /></div>
          </aside>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function MasterFiche() {
  const { id } = useParams();
  const { formations, loaded } = useMasters();
  const nav = useNavigate();
  const f = formations.find((x) => x.id === decodeURIComponent(id || ''));
  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8 pt-2">
      <button onClick={() => (window.history.length > 1 ? nav(-1) : nav('/masters'))} className="inline-flex min-h-[44px] items-center gap-1 rounded-lg pr-3 text-[15px] font-semibold text-brand">
        <Icon name="back" />Retour aux résultats
      </button>
      {f ? <FicheBody f={f} /> : loaded ? <Empty>Cette fiche n’existe pas ou n’est plus dans le catalogue. <Link className="font-semibold text-brand underline" to="/masters">Explorer les masters</Link></Empty> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------

function Calendrier() {
  const { formations, perso, today } = useMasters();
  const [favOnly, setFavOnly] = useState(Object.keys(perso.favoris).length > 0);
  const list = favOnly ? formations.filter((f) => perso.favoris[f.id]) : formations;
  const { dated, toVerify } = calendarOf(list, today);
  const upcoming = dated.filter((d) => d.echeance.date! >= today);
  const past = dated.filter((d) => d.echeance.date! < today);
  const byDay = new Map<string, typeof upcoming>();
  for (const d of upcoming) byDay.set(d.echeance.date!, [...(byDay.get(d.echeance.date!) || []), d]);
  return (
    <div className="space-y-5">
      <label className="flex min-h-[44px] items-center gap-3 text-[15px] font-semibold">
        <input type="checkbox" className="h-5 w-5" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} />
        Seulement mes favoris
      </label>
      <section aria-labelledby="cal-a-venir">
        <h2 id="cal-a-venir" className="mb-2 text-lg font-bold">Dates connues</h2>
        {!byDay.size && <Empty>Aucune date à venir {favOnly ? 'pour vos favoris' : 'dans le catalogue'}.</Empty>}
        <ol className="space-y-3">
          {[...byDay.entries()].map(([day, items]) => (
            <li key={day} className="card !p-4">
              <div className="mb-2 font-bold capitalize tabular-nums">{frDay(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <ul className="space-y-2">
                {items.map((it) => (
                  <li key={it.formation.id + it.echeance.id} className="flex flex-wrap items-center gap-2 text-[15px]">
                    <span className="font-semibold">{it.echeance.libelle ?? ECHEANCE_LABELS[it.echeance.type]}</span>
                    {it.echeance.heure && <span className="tabular-nums">à {it.echeance.heure}</span>}
                    <span>—</span>
                    <Link className="break-words font-medium text-brand underline" to={fichePath(it.formation.id)}>{it.formation.parcours.intitule}, {it.formation.etablissement.nom}</Link>
                    <UrgencyTag level={it.level} days={it.days} />
                    {it.echeance.statut === 'a-verifier' && <StateTag tone="warn" icon="alert">À vérifier</StateTag>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="cal-verifier">
        <h2 id="cal-verifier" className="mb-2 text-lg font-bold">Dates à vérifier</h2>
        {!toVerify.length ? <Empty>Rien à vérifier.</Empty> : (
          <ul className="space-y-2">
            {toVerify.map((t, i) => (
              <li key={t.formation.id + (t.echeance?.id ?? i)} className="card flex flex-wrap items-center gap-2 !p-3 text-[15px]">
                <StateTag tone="warn" icon="alert">À vérifier</StateTag>
                <span className="font-semibold">{t.echeance ? ECHEANCE_LABELS[t.echeance.type] : 'Calendrier'}</span>
                <span>—</span>
                <Link className="break-words font-medium text-brand underline" to={fichePath(t.formation.id)}>{t.formation.parcours.intitule}, {t.formation.etablissement.nom}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {past.length > 0 && (
        <details className="card !p-4">
          <summary className="min-h-[44px] cursor-pointer font-semibold">Dates passées ({past.length})</summary>
          <ul className="mt-2 space-y-1 text-[15px]">
            {past.map((it) => <li key={it.formation.id + it.echeance.id} className="tabular-nums">{frDay(it.echeance.date!)} — {ECHEANCE_LABELS[it.echeance.type]} — {it.formation.parcours.intitule}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function MesDossiers() {
  const { formations, perso, today, setSuivi } = useMasters();
  const favs = formations.filter((f) => perso.favoris[f.id] || perso.suivi[f.id]);
  const [cmp, setCmp] = useState<string[]>([]);
  const chosen = cmp.map((id) => formations.find((f) => f.id === id)).filter((f): f is NonNullable<typeof f> => !!f);
  const rows = chosen.length >= 2 ? compareRows(chosen, perso, today) : [];
  if (!favs.length) {
    return (
      <Empty>
        <p className="mb-3">Aucun favori pour l’instant.</p>
        <Link to="/masters" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 font-semibold text-white">
          <Icon name="search" />Explorer les masters
        </Link>
      </Empty>
    );
  }
  return (
    <div className="space-y-5">
      <ul className="space-y-3">
        {favs.map((f) => {
          const s = perso.suivi[f.id];
          const nd = nextDeadline(f, today);
          const u = urgencyOf(nd?.date ?? null, today);
          const done = s?.pieces.filter((p) => p.fait).length ?? 0;
          return (
            <li key={f.id} className="card !p-4">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Link to={fichePath(f.id)} className="break-words text-lg font-bold hover:underline">{f.parcours.intitule}</Link>
                  <div className="break-words text-[15px] text-ink-soft dark:text-slate-300">{f.etablissement.nom}{f.campus.ville ? ` · ${f.campus.ville}` : ''}</div>
                </div>
                <FavButton id={f.id} compact />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CampaignTag state={campaignState(f, today)} />
                {nd ? <span className="text-[15px] tabular-nums">{ECHEANCE_LABELS[nd.type]} : {frDay(nd.date!)}</span> : <StateTag tone="warn" icon="alert">Dates à vérifier</StateTag>}
                <UrgencyTag {...u} />
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-4">
                <label className="text-sm font-semibold">
                  Mon avancement
                  <select className="input mt-1 min-h-[44px] !w-auto" value={s?.statut ?? 'a-etudier'} onChange={(e) => setSuivi(f.id, { statut: e.target.value as SuiviStatut })}>
                    {SUIVI_STATUTS.map((x) => <option key={x} value={x}>{SUIVI_LABELS[x]}</option>)}
                  </select>
                </label>
                <span className="text-[15px]">Pièces : {done}/{s?.pieces.length ?? 0}</span>
                {s?.note && <span className="text-[15px] text-ink-soft dark:text-slate-400">Note enregistrée</span>}
                <label className="flex min-h-[44px] items-center gap-2 text-[15px] font-semibold">
                  <input type="checkbox" className="h-5 w-5" checked={cmp.includes(f.id)} disabled={!cmp.includes(f.id) && cmp.length >= 3} onChange={(e) => setCmp((c) => (e.target.checked ? [...c, f.id] : c.filter((x) => x !== f.id)))} />
                  Comparer
                </label>
              </div>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="cmp-title">
        <h2 id="cmp-title" className="mb-2 text-lg font-bold">Comparer deux ou trois formations</h2>
        {chosen.length < 2 ? (
          <p className="text-[15px] text-ink-soft dark:text-slate-400">Cochez « Comparer » sur deux ou trois formations ({chosen.length} sélectionnée{chosen.length > 1 ? 's' : ''}).</p>
        ) : (
          <>
            {/* Tableau (tablette et ordinateur) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-[15px]">
                <caption className="sr-only">Comparaison des formations, mêmes critères dans le même ordre</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-48 border-b border-line p-2 dark:border-white/10">Critère</th>
                    {chosen.map((f) => <th key={f.id} scope="col" className="border-b border-line p-2 align-bottom dark:border-white/10">{f.parcours.intitule}<div className="font-normal text-ink-soft dark:text-slate-400">{f.etablissement.nom}</div></th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.critere}>
                      <th scope="row" className="border-b border-line p-2 align-top font-semibold dark:border-white/10">{r.critere}</th>
                      {r.valeurs.map((v, i) => <td key={i} className={cx('border-b border-line p-2 align-top dark:border-white/10', r.bloquant?.[i] && 'font-semibold text-rose-800 dark:text-rose-200')}>{r.bloquant?.[i] ? '✕ ' : ''}{v}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Téléphone : les valeurs sous chaque critère */}
            <dl className="space-y-3 md:hidden">
              {rows.map((r) => (
                <div key={r.critere} className="card !p-3">
                  <dt className="font-bold">{r.critere}</dt>
                  {r.valeurs.map((v, i) => (
                    <dd key={i} className={cx('mt-1 text-[15px]', r.bloquant?.[i] && 'font-semibold text-rose-800 dark:text-rose-200')}>
                      <span className="font-semibold">{chosen[i].parcours.intitule} : </span>{r.bloquant?.[i] ? '✕ ' : ''}{v}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Donnees() {
  const { formations, perso, setPerso, replacePerso } = useMasters();
  const [msg, setMsg] = useState<string | null>(null);
  const [imp, setImp] = useState<ImportPreview | null>(null);
  const [skipDup, setSkipDup] = useState(true);
  const [rest, setRest] = useState<RestorePreview | null>(null);
  const [paste, setPaste] = useState('');
  const controlees = formations.filter((f) => f.statutFiche === 'controlee').length;

  const onImport = async (text: string) => {
    setImp(previewImport(text, formations));
  };
  const confirmImport = async () => {
    if (!imp?.ok) return;
    const next = applyImport(perso, imp, Date.now(), { skipDoublons: skipDup });
    await replacePerso(next, 'Avant import du catalogue Masters');
    setMsg(`Import appliqué : ${imp.creations.length} création(s), ${imp.changements.length} modification(s). Favoris, notes et suivi conservés.`);
    setImp(null);
    setPaste('');
  };
  const confirmRestore = async () => {
    if (!rest?.perso) return;
    await replacePerso(rest.perso, 'Avant restauration d’une sauvegarde Masters');
    setMsg('Sauvegarde restaurée. L’état précédent a été mis de côté dans les sauvegardes automatiques (Réglages).');
    setRest(null);
  };
  const setProfil = (patch: Partial<Profil>) => setPerso((p) => ({ ...p, profil: { ...p.profil, ...patch } }));

  return (
    <div className="space-y-5">
      {msg && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-[15px] font-medium text-emerald-900 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-100">{msg}</div>}

      <Card>
        <h2 id="profil" className="mb-1 text-lg font-bold">Mon profil (sur cet appareil)</h2>
        <p className="mb-3 text-[15px] text-ink-soft dark:text-slate-300">Sert uniquement à comparer les conditions de diplôme. Rien n’est transmis.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Plus haut niveau validé
            <select className="input mt-1 min-h-[44px]" value={perso.profil.niveauValide ?? ''} onChange={(e) => setProfil({ niveauValide: (e.target.value || null) as Profil['niveauValide'] })}>
              <option value="">Non renseigné</option>
              <option value="bac+2">Bac+2 (120 ECTS)</option>
              <option value="bac+3">Bac+3 (180 ECTS)</option>
              <option value="bac+4">Bac+4 (240 ECTS)</option>
              <option value="bac+5">Bac+5 (300 ECTS)</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Année en cours de préparation
            <select className="input mt-1 min-h-[44px]" value={perso.profil.niveauEnCours ?? ''} onChange={(e) => setProfil({ niveauEnCours: (e.target.value || null) as Profil['niveauEnCours'] })}>
              <option value="">Aucune</option>
              <option value="bac+3">Bac+3 (ex. L3)</option>
              <option value="bac+4">Bac+4 (ex. M1)</option>
              <option value="bac+5">Bac+5 (ex. M2)</option>
            </select>
          </label>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-lg font-bold">Catalogue</h2>
        <ul className="mb-3 text-[15px]">
          <li>{formations.length} fiche(s) au total, dont {perso.catalogueImporte.length} importée(s)</li>
          <li>{controlees} contrôlée(s), {formations.length - controlees} à compléter</li>
          <li>Dernier import : {perso.dernierImport ? formatDateFr(perso.dernierImport, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'aucun (catalogue intégré)'}</li>
        </ul>
        <h3 className="font-semibold">Importer le catalogue</h3>
        <p className="mb-2 text-[15px] text-ink-soft dark:text-slate-300">Fichier JSON au format « cap-prepa.masters » (voir docs/MASTERS_IMPORT.md). Un aperçu s’affiche avant toute modification ; un fichier invalide ne change rien.</p>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white focus-within:outline focus-within:outline-2 focus-within:outline-brand">
            Choisir un fichier
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) await onImport(await readFileText(file)); e.target.value = ''; }} />
          </label>
        </div>
        <label className="mt-3 block text-sm font-semibold">
          Ou coller le JSON
          <textarea className="input mt-1 min-h-[96px] font-mono text-sm" value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} />
        </label>
        <Button variant="soft" className="mt-2" disabled={!paste.trim()} onClick={() => onImport(paste)}>Prévisualiser l’import</Button>
      </Card>

      <Card>
        <h2 className="mb-1 text-lg font-bold">Mes données</h2>
        <p className="mb-3 text-[15px] text-ink-soft dark:text-slate-300">Favoris, avancement, notes, listes de pièces, profil et fiches importées. Aucune pièce personnelle n’est enregistrée.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={async () => { const r = await shareOrDownload(`cap-prepa-masters-${new Date().toISOString().slice(0, 10)}.json`, exportPerso(perso, Date.now())); setMsg(r === 'annule' ? 'Sauvegarde annulée.' : 'Sauvegarde créée.'); }}>Sauvegarder mes données</Button>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold ring-1 ring-line focus-within:outline focus-within:outline-2 focus-within:outline-brand dark:ring-white/20">
            Restaurer une sauvegarde
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setRest(previewRestore(await readFileText(file), perso)); e.target.value = ''; }} />
          </label>
        </div>
      </Card>

      <Modal open={!!imp} onClose={() => setImp(null)} title="Aperçu de l’import" wide>
        {imp && !imp.ok && (
          <div>
            <p className="mb-2 font-semibold text-rose-800 dark:text-rose-200">Import refusé : rien n’a été modifié.</p>
            <ul className="list-disc space-y-1 pl-6 text-[15px]">{imp.errors.map((e) => <li key={e} className="break-words">{e}</li>)}</ul>
            <Button className="mt-4" variant="outline" onClick={() => setImp(null)}>Fermer</Button>
          </div>
        )}
        {imp?.ok && (
          <div className="space-y-3 text-[15px]">
            <ul className="space-y-1">
              <li><strong>{imp.creations.length}</strong> création(s){imp.creations.length ? ' : ' + imp.creations.map((f) => f.parcours.intitule).join(', ') : ''}</li>
              <li><strong>{imp.changements.length}</strong> modification(s){imp.changements.map((c) => ` · ${c.apres.parcours.intitule} (${c.champs.join(', ')})`).join('')}</li>
              <li><strong>{imp.identiques.length}</strong> fiche(s) identique(s), sans changement</li>
              <li><strong>{imp.doublons.length}</strong> doublon(s) possible(s)</li>
              <li><strong>{imp.conflits.length}</strong> conflit(s)</li>
            </ul>
            {imp.doublons.map((d) => <p key={d.id} className="break-words rounded-lg bg-amber-50 p-2 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">Doublon possible : {d.id} ressemble à {d.autreId}. {d.raison}</p>)}
            {imp.doublons.length > 0 && (
              <label className="flex min-h-[44px] items-center gap-3 font-semibold"><input type="checkbox" className="h-5 w-5" checked={skipDup} onChange={(e) => setSkipDup(e.target.checked)} />Ne pas importer les doublons possibles</label>
            )}
            {imp.conflits.map((c, i) => <p key={c.id + i} className="break-words rounded-lg bg-amber-50 p-2 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">Conflit sur {c.id} : {c.raison}</p>)}
            {imp.warnings.map((w) => <p key={w} className="break-words text-ink-soft dark:text-slate-400">{w}</p>)}
            <p className="text-ink-soft dark:text-slate-400">Conséquence : les fiches listées sont ajoutées ou remplacées. Vos favoris, notes, avancements et listes de pièces ne sont jamais modifiés. Une sauvegarde automatique est faite avant.</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={confirmImport} disabled={!imp.creations.length && !imp.changements.length}>Confirmer l’import</Button>
              <Button variant="outline" onClick={() => setImp(null)}>Annuler</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!rest} onClose={() => setRest(null)} title="Restaurer une sauvegarde">
        {rest && !rest.ok && (
          <div>
            <p className="mb-2 font-semibold text-rose-800 dark:text-rose-200">Fichier refusé : rien n’a été modifié.</p>
            <ul className="list-disc pl-6 text-[15px]">{rest.errors.map((e) => <li key={e} className="break-words">{e}</li>)}</ul>
            <Button className="mt-4" variant="outline" onClick={() => setRest(null)}>Fermer</Button>
          </div>
        )}
        {rest?.ok && (
          <div className="space-y-3 text-[15px]">
            <p>Cette sauvegarde remplacera vos données Masters actuelles :</p>
            <ul className="list-disc pl-6">{rest.resume.map((r) => <li key={r}>{r}</li>)}</ul>
            {rest.ancien && <p className="rounded-lg bg-amber-50 p-2 font-semibold text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">Attention : ce fichier est plus ancien que vos dernières modifications sur cet appareil.</p>}
            <p className="text-ink-soft dark:text-slate-400">L’état actuel est d’abord mis de côté dans les sauvegardes automatiques.</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={confirmRestore}>Remplacer par la sauvegarde</Button>
              <Button variant="outline" onClick={() => setRest(null)}>Annuler</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ---------------------------------------------------------------------------

/** Bloc compact pour « Aujourd'hui » : trois échéances les plus proches parmi les favoris. */
export function MastersDeadlinesBlock() {
  const { formations, perso, today } = useMasters();
  const up = useMemo(() => upcomingForFavorites(formations, perso, today), [formations, perso, today]);
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold"><Icon name="calendar" />Prochaines échéances</h2>
        <Link to="/masters?vue=calendrier" className="text-sm font-semibold text-brand">Calendrier →</Link>
      </div>
      {up.state === 'aucun-favori' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[15px]">
          <span className="text-ink-soft dark:text-slate-300">Aucune formation en favori.</span>
          <Link to="/masters" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 font-semibold text-white"><Icon name="search" />Explorer les masters</Link>
        </div>
      )}
      {up.state === 'aucune-date' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[15px]">
          <span className="text-ink-soft dark:text-slate-300">Aucune date connue pour vos favoris.</span>
          <Link to="/masters?vue=calendrier" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 font-semibold ring-1 ring-line dark:ring-white/20"><Icon name="alert" />Vérifier les dates</Link>
        </div>
      )}
      {up.state === 'ok' && (
        <ul className="divide-y divide-line dark:divide-white/10">
          {up.items.map((it) => (
            <li key={it.formation.id + it.echeance.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-[15px]">
              <span className="w-28 font-semibold tabular-nums">{frDay(it.echeance.date!, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <Link to={fichePath(it.formation.id)} className="min-w-0 flex-1 break-words font-medium hover:underline">{it.formation.parcours.intitule} — {it.formation.etablissement.nom}</Link>
              <span>{ECHEANCE_LABELS[it.echeance.type]}</span>
              <UrgencyTag level={it.level} days={it.days} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
