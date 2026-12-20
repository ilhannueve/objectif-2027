/** Éléments d'interface du module Masters et IAE : icônes vectorielles locales, badges d'état, fiche détaillée. */
import React from 'react';
import { Link } from 'react-router-dom';
import { cx } from './ui';
import { useMasters } from '../state/masters';
import {
  CAMPAIGN_LABELS,
  DIPLOME_LABELS,
  ECHEANCE_LABELS,
  ENTREE_LABELS,
  SUIVI_LABELS,
  SUIVI_STATUTS,
  URGENCY_LABELS,
  VERDICT_LABELS,
  campaignState,
  eligibility,
  frDay,
  money,
  nextDeadline,
  nextStep,
  triLabel,
  urgencyOf,
  type CampaignState,
  type Echeance,
  type Formation,
  type SuiviStatut,
  type Urgency,
  type Verdict,
} from '../core/masters';

const PATHS: Record<string, string> = {
  star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z',
  calendar: 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4.2-4.2',
  folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  data: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 4l9 16H3zM12 10v4M12 17.5v.5',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.5',
  cross: 'M6 6l12 12M18 6L6 18',
  filter: 'M4 5h16l-6 7.5V19l-4-2v-4.5z',
  back: 'M15 5l-7 7 7 7',
  school: 'M3 9l9-5 9 5-9 5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5',
};

export function Icon({ name, className, filled }: { name: keyof typeof PATHS | string; className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={cx('h-5 w-5 shrink-0', className)} aria-hidden fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name] ?? PATHS.info} />
    </svg>
  );
}

/** État par texte + symbole : la couleur n'est jamais la seule information. */
export function StateTag({ tone, icon, children }: { tone: 'ok' | 'warn' | 'urgent' | 'neutral' | 'info'; icon?: string; children: React.ReactNode }) {
  const cls = {
    ok: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/30',
    warn: 'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30',
    urgent: 'bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/30',
    neutral: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-white/10 dark:text-slate-200 dark:ring-white/10',
    info: 'bg-brand-soft text-brand-deep ring-blue-200 dark:bg-white/10 dark:text-[#9cc0f0] dark:ring-white/10',
  }[tone];
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-sm font-semibold ring-1', cls)}>
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {children}
    </span>
  );
}

export function CampaignTag({ state }: { state: CampaignState }) {
  const map: Record<CampaignState, ['ok' | 'warn' | 'neutral' | 'info', string]> = { ouverte: ['ok', 'check'], 'a-venir': ['info', 'calendar'], close: ['neutral', 'cross'], inconnu: ['warn', 'alert'] };
  const [tone, icon] = map[state];
  return <StateTag tone={tone} icon={icon}>Candidatures : {CAMPAIGN_LABELS[state].toLowerCase()}</StateTag>;
}

export function UrgencyTag({ level, days }: { level: Urgency; days: number | null }) {
  if (!level || days === null) return null;
  const tone = level === 'j-30' ? 'info' : level === 'j-7' ? 'warn' : 'urgent';
  return <StateTag tone={tone} icon={tone === 'urgent' ? 'alert' : 'calendar'}>{URGENCY_LABELS[level]}{days > 1 ? ` · ${days} jours` : ''}</StateTag>;
}

export function VerdictTag({ verdict }: { verdict: Verdict }) {
  const map: Record<Verdict, ['ok' | 'warn' | 'urgent' | 'info', string]> = { incompatible: ['urgent', 'cross'], 'sous-reserve': ['warn', 'alert'], 'a-verifier': ['warn', 'info'], 'compatible-sur-pieces': ['ok', 'check'] };
  const [tone, icon] = map[verdict];
  return <StateTag tone={tone} icon={icon}>{VERDICT_LABELS[verdict]}</StateTag>;
}

export function FavButton({ id, compact }: { id: string; compact?: boolean }) {
  const { perso, toggleFavori } = useMasters();
  const on = !!perso.favoris[id];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavori(id);
      }}
      aria-pressed={on}
      className={cx(
        'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold ring-1 transition',
        on ? 'bg-amber-50 text-amber-900 ring-amber-300 dark:bg-amber-500/15 dark:text-amber-100' : 'bg-white text-ink ring-line hover:bg-paper-soft dark:bg-white/5 dark:text-slate-100 dark:ring-white/15',
      )}
    >
      <Icon name="star" filled={on} className={on ? 'text-amber-500' : ''} />
      {compact ? <span className="sr-only">{on ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span> : on ? 'Dans mes favoris' : 'Ajouter à mes favoris'}
    </button>
  );
}

export function fichePath(id: string) {
  return `/masters/fiche/${encodeURIComponent(id)}`;
}

function echeanceText(e: Echeance): string {
  if (!e.date) return 'Date non connue — à vérifier';
  const base = e.dateFin ? `du ${frDay(e.date)} au ${frDay(e.dateFin)}` : frDay(e.date);
  return `${base}${e.heure ? ` à ${e.heure}` : ''}${e.statut === 'a-verifier' ? ' (à vérifier)' : ''}`;
}

/** Carte de résultat : intitulé dominant, établissement, campus, entrée, alternance, accès, date, favori. */
export function FormationCard({ f, selected, onOpen }: { f: Formation; selected?: boolean; onOpen?: () => void }) {
  const { today, perso } = useMasters();
  const st = campaignState(f, today);
  const nd = nextDeadline(f, today);
  const u = urgencyOf(nd?.date ?? null, today);
  const y = f.anneeEntree === 'M1' || f.anneeEntree === 'M2' ? f.anneeEntree : null;
  const suivi = perso.suivi[f.id]?.statut;
  return (
    <article className={cx('card !p-4 transition', selected && 'ring-2 ring-brand')}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-bold leading-snug">
            <Link to={fichePath(f.id)} onClick={(e) => { if (onOpen) { e.preventDefault(); onOpen(); } }} className="rounded hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
              {f.parcours.intitule}
            </Link>
          </h3>
          <div className="mt-0.5 break-words text-[15px] text-ink-soft dark:text-slate-300">
            {f.etablissement.nom}
            {f.campus.ville ? ` · ${f.campus.ville}` : ''}
            {f.campus.region ? ` (${f.campus.region})` : ''}
          </div>
        </div>
        <FavButton id={f.id} compact />
      </div>
      <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1 text-[15px] sm:grid-cols-2">
        <div><dt className="inline text-ink-soft dark:text-slate-400">Entrée : </dt><dd className="inline font-medium">{ENTREE_LABELS[f.anneeEntree]}</dd></div>
        <div><dt className="inline text-ink-soft dark:text-slate-400">Alternance : </dt><dd className="inline font-medium">{y ? triLabel(f.alternance[y]) : 'Non vérifié'}</dd></div>
        <div><dt className="inline text-ink-soft dark:text-slate-400">Accès extérieur : </dt><dd className="inline font-medium">{{ ouvert: 'Ouvert', ferme: 'Fermé', inconnu: 'Non vérifié' }[f.acces.externe]}</dd></div>
        <div><dt className="inline text-ink-soft dark:text-slate-400">Condition : </dt><dd className="inline font-medium">{f.acces.conditions.find((c) => c.type === 'diplome')?.libelle ?? 'Non vérifiée'}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <CampaignTag state={st} />
        {nd ? <span className="text-[15px] font-medium tabular-nums">{ECHEANCE_LABELS[nd.type]} : {frDay(nd.date!)}</span> : <span className="text-sm text-ink-soft dark:text-slate-400">Aucune date connue</span>}
        <UrgencyTag {...u} />
        {suivi && <StateTag tone="neutral" icon="folder">Mon suivi : {SUIVI_LABELS[suivi]}</StateTag>}
      </div>
    </article>
  );
}

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section aria-labelledby={id} className="border-t border-line pt-4 dark:border-white/10">
      <h2 id={id} className="mb-2 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** Contenu complet d'une fiche, réutilisé en page et en panneau de détail. */
export function FicheBody({ f, headingLevel = 1 }: { f: Formation; headingLevel?: 1 | 2 }) {
  const { perso, today, setSuivi } = useMasters();
  const el = eligibility(f, perso.profil);
  const st = campaignState(f, today);
  const suivi = perso.suivi[f.id] ?? { statut: 'a-etudier' as SuiviStatut, note: '', pieces: [], majLe: 0 };
  const srcOf = (id: string | null) => f.sources.find((s) => s.id === id);
  const H = headingLevel === 1 ? 'h1' : 'h2';
  const [newPiece, setNewPiece] = React.useState('');
  const sid = f.id.replace(/[^a-z0-9]/g, '');

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <H className="break-words text-[26px] font-extrabold leading-tight sm:text-[30px]">{f.parcours.intitule}</H>
        <div className="break-words text-base text-ink-soft dark:text-slate-300">
          {f.etablissement.nom}
          {f.parcours.mention ? ` · Mention ${f.parcours.mention}` : ''}
          {f.campus.ville ? ` · ${f.campus.ville}` : ''}
          {f.campus.region ? ` (${f.campus.region})` : ''}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FavButton id={f.id} />
          <CampaignTag state={st} />
        </div>
        <p className="text-sm text-ink-soft dark:text-slate-400">Un favori ou une case cochée ici n’est jamais une inscription officielle : la candidature se fait sur le portail de l’établissement.</p>
      </header>

      <Section title="Puis-je candidater ?" id={`pc-${sid}`}>
        <div className="mb-2"><VerdictTag verdict={el.verdict} /></div>
        {!perso.profil.niveauValide && !perso.profil.niveauEnCours && (
          <p className="mb-2 text-[15px]"><Link className="font-semibold text-brand underline" to="/masters?vue=donnees#profil">Renseigner mon profil</Link> pour comparer les conditions de diplôme.</p>
        )}
        <ul className="space-y-2">
          {el.results.map((r) => (
            <li key={r.condition.id} className="flex gap-2 text-[15px]">
              <Icon name={r.result === 'remplie' ? 'check' : r.result === 'non-remplie' ? 'cross' : 'alert'} className={cx('mt-0.5', r.result === 'remplie' ? 'text-emerald-700' : r.result === 'non-remplie' ? 'text-rose-700' : 'text-amber-700')} />
              <div>
                <div className="font-semibold">{r.condition.libelle} <span className="font-normal text-ink-soft dark:text-slate-400">— {{ remplie: 'remplie', 'sous-reserve': 'sous réserve', 'a-verifier': 'à vérifier', 'non-remplie': 'non remplie' }[r.result]}</span></div>
                <div>{r.explication}</div>
                {r.condition.note && <div className="text-ink-soft dark:text-slate-400">{r.condition.note}</div>}
              </div>
            </li>
          ))}
          {!el.results.length && <li className="text-[15px]">Aucune condition vérifiée n’est enregistrée pour cette fiche.</li>}
        </ul>
        <dl className="mt-3 space-y-1 text-[15px]">
          <div><dt className="inline font-semibold">Accès des candidats extérieurs : </dt><dd className="inline">{{ ouvert: 'ouvert', ferme: 'fermé', inconnu: 'non vérifié' }[f.acces.externe]}</dd></div>
          {f.acces.modalites && <div><dt className="inline font-semibold">Modalités : </dt><dd className="inline">{f.acces.modalites}</dd></div>}
          <div><dt className="inline font-semibold">Disciplines admises : </dt><dd className="inline">{f.acces.disciplinesAdmises ? f.acces.disciplinesAdmises.join(', ') : 'non vérifiées'}</dd></div>
          {f.acces.disciplinesNote && <div className="text-ink-soft dark:text-slate-400">{f.acces.disciplinesNote}</div>}
        </dl>
      </Section>

      <Section title="Ce qu’il me manque">
        {el.motifs.length > 0 && (
          <div className="mb-2 rounded-xl bg-rose-50 p-3 text-[15px] text-rose-900 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-100">
            <div className="flex items-center gap-2 font-semibold"><Icon name="cross" />Motif d’incompatibilité</div>
            <ul className="mt-1 list-disc pl-6">{el.motifs.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        )}
        {el.manque.length ? <ul className="list-disc space-y-1 pl-6 text-[15px]">{el.manque.map((m) => <li key={m}>{m}</li>)}</ul> : <p className="text-[15px]">Rien d’identifié d’après les informations enregistrées. Une preuve absente ne vaut ni validation ni refus.</p>}
      </Section>

      <Section title="Prochaine étape">
        <p className="text-[15px] font-medium">{nextStep(f, perso, today)}</p>
        <label className="mt-3 block text-sm font-semibold">
          Mon avancement (personnel)
          <select className="input mt-1 !w-auto min-h-[44px]" value={suivi.statut} onChange={(e) => setSuivi(f.id, { statut: e.target.value as SuiviStatut })}>
            {SUIVI_STATUTS.map((s) => <option key={s} value={s}>{SUIVI_LABELS[s]}</option>)}
          </select>
        </label>
      </Section>

      <Section title="Calendrier">
        <ul className="space-y-2">
          {f.echeances.map((e) => {
            const u = urgencyOf(e.date, today);
            const src = srcOf(e.sourceId);
            return (
              <li key={e.id} className="flex flex-wrap items-center gap-2 text-[15px]">
                <span className="font-semibold">{e.libelle ?? ECHEANCE_LABELS[e.type]} :</span>
                <span className="tabular-nums">{echeanceText(e)}</span>
                {e.date && e.date >= today && <UrgencyTag {...u} />}
                {!e.date && <StateTag tone="warn" icon="alert">À vérifier</StateTag>}
                {src && <span className="text-sm text-ink-soft dark:text-slate-400">source : {src.titre}</span>}
              </li>
            );
          })}
          {!f.echeances.length && <li className="text-[15px]">Aucune échéance enregistrée : à vérifier.</li>}
        </ul>
        <p className="mt-2 text-sm text-ink-soft dark:text-slate-400">Heures affichées seulement si la source les indique. Jours civils de Paris.</p>
      </Section>

      <Section title="Pièces, tests et frais">
        <div className="text-[15px]">
          <div className="font-semibold">Tests</div>
          {f.tests.length ? (
            <ul className="list-disc pl-6">{f.tests.map((t) => <li key={t.nom}>{t.nom} — {{ exige: 'exigé', facultatif: 'facultatif', inconnu: 'statut non vérifié' }[t.statut]}{t.dispense ? ` · ${t.dispense}` : ''}{t.note ? ` · ${t.note}` : ''}</li>)}</ul>
          ) : <p>Aucun test enregistré : non vérifié.</p>}
          <div className="mt-2 font-semibold">Frais</div>
          <p>Candidature : {money(f.frais.candidature.montant)}{f.frais.candidature.note ? ` (${f.frais.candidature.note})` : ''} · Scolarité : {money(f.frais.scolarite.montant)}{f.frais.scolarite.note ? ` (${f.frais.scolarite.note})` : ''}</p>
          <div className="mt-2 font-semibold">Diplôme</div>
          <p>{DIPLOME_LABELS[f.diplome.type]}{f.diplome.libelle ? ` — ${f.diplome.libelle}` : ''} · {ENTREE_LABELS[f.anneeEntree]}{f.niveauFinal ? `, niveau final ${f.niveauFinal}` : ''}</p>
          <div className="mt-2 font-semibold">Portail</div>
          <p>{f.portail.nom ?? 'Non vérifié'}{f.portail.note ? ` — ${f.portail.note}` : ''}</p>
        </div>
        <div className="mt-3">
          <div className="text-[15px] font-semibold">Ma liste de pièces (rien n’est enregistré, seulement la case)</div>
          <ul className="mt-1 space-y-1">
            {suivi.pieces.map((pc) => (
              <li key={pc.id} className="flex items-center gap-2">
                <label className="flex min-h-[44px] flex-1 items-center gap-3 text-[15px]">
                  <input type="checkbox" className="h-5 w-5" checked={pc.fait} onChange={(e) => setSuivi(f.id, { pieces: suivi.pieces.map((x) => (x.id === pc.id ? { ...x, fait: e.target.checked } : x)) })} />
                  {pc.libelle}
                </label>
                <button className="min-h-[44px] min-w-[44px] rounded-lg text-ink-soft hover:bg-slate-100 dark:hover:bg-white/10" aria-label={`Retirer ${pc.libelle}`} onClick={() => setSuivi(f.id, { pieces: suivi.pieces.filter((x) => x.id !== pc.id) })}><Icon name="cross" className="mx-auto" /></button>
              </li>
            ))}
          </ul>
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const l = newPiece.trim();
              if (!l) return;
              setSuivi(f.id, { pieces: [...suivi.pieces, { id: `p${Date.now().toString(36)}`, libelle: l.slice(0, 300), fait: false }] });
              setNewPiece('');
            }}
          >
            <label className="sr-only" htmlFor={`piece-${sid}`}>Nouvelle pièce</label>
            <input id={`piece-${sid}`} className="input min-h-[44px]" placeholder="Ex. CV, lettre, relevés de notes" value={newPiece} onChange={(e) => setNewPiece(e.target.value)} />
            <button type="submit" className="min-h-[44px] rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-deep dark:bg-white/10 dark:text-slate-100">Ajouter</button>
          </form>
        </div>
        <label className="mt-3 block text-[15px] font-semibold">
          Mes notes (sur cet appareil)
          <textarea className="input mt-1 min-h-[96px]" value={suivi.note} onChange={(e) => setSuivi(f.id, { note: e.target.value })} />
        </label>
      </Section>

      <Section title="Sources officielles">
        <ul className="space-y-2">
          {f.sources.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-1 font-semibold text-brand underline">
                <Icon name="external" />Consulter la source officielle
              </a>
              <div className="break-words text-sm text-ink-soft dark:text-slate-400">{s.titre}{s.consulteLe ? ` — consultée le ${frDay(s.consulteLe)}` : ''}</div>
            </li>
          ))}
        </ul>
        {f.lienCandidature && (
          <a href={f.lienCandidature} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 font-semibold text-white">
            <Icon name="external" />Ouvrir la candidature
          </a>
        )}
        <p className="mt-2 text-sm text-ink-soft dark:text-slate-400">Fiche vérifiée le {f.verifieLe ? frDay(f.verifieLe) : '— (non vérifiée)'} · {f.statutFiche === 'controlee' ? 'fiche contrôlée' : 'fiche à compléter'}.{f.remarques ? ` ${f.remarques}` : ''}</p>
      </Section>
    </div>
  );
}
