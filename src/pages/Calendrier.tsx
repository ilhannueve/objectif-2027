import { useState } from 'react';
import { useStore } from '../state/store';
import { Badge, Card, Segmented, cx } from '../components/ui';
import { daysBetween, formatDateFr, parseDayKey, startOfDay } from '../core/dates';
import type { ApplicationStatus, CalendarEvent } from '../core/schema';

const STATUS: { value: ApplicationStatus['status']; label: string }[] = [
  { value: 'a-etudier', label: 'À étudier' },
  { value: 'interesse', label: 'Intéressé' },
  { value: 'inscrit', label: 'Inscrit' },
  { value: 'dossier-envoye', label: 'Dossier envoyé' },
  { value: 'admissible', label: 'Admissible' },
  { value: 'admis', label: 'Admis' },
  { value: 'abandonne', label: 'Abandonné' },
];

function isIso(d?: string) {
  return !!d && /^\d{4}-\d{2}-\d{2}$/.test(d);
}

function fmt(d?: string) {
  if (!d) return 'non communiquée';
  if (isIso(d)) return formatDateFr(d);
  return d; // ex. « mars 2027 (estimation) »
}

export function Calendrier() {
  const { calendar, progress, update, now } = useStore();
  const [sector, setSector] = useState<'tous' | 'public' | 'prive'>('tous');
  const today = startOfDay(now);
  const list = calendar.filter((e) => sector === 'tous' || e.sector === sector).sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name));

  return (
    <div className="space-y-5 pb-8 pt-2">
      <header>
        <h1 className="h1">Calendrier des concours et examens</h1>
        <p className="muted mt-1">Les conditions et dates doivent toujours être vérifiées sur les sites officiels. Les estimations sont signalées comme telles. Votre professeur peut fournir des mises à jour importables (onglet ChatGPT).</p>
      </header>
      <Segmented value={sector} onChange={setSector} options={[{ value: 'tous', label: 'Tous' }, { value: 'public', label: 'Public' }, { value: 'prive', label: 'Privé & études' }]} />
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((e) => (
          <EventCard key={e.id} e={e} today={today} status={progress.applications[e.id]?.status} onStatus={(status) => update((p) => ({ ...p, applications: { ...p.applications, [e.id]: { eventId: e.id, status } } }))} />
        ))}
      </div>
    </div>
  );
}

function EventCard({ e, today, status, onStatus }: { e: CalendarEvent; today: number; status?: ApplicationStatus['status']; onStatus: (s: ApplicationStatus['status']) => void }) {
  const dates = [
    ...(e.registrationOpen ? [{ label: 'Ouverture des inscriptions', date: e.registrationOpen }] : []),
    ...(e.registrationClose ? [{ label: 'Clôture des inscriptions', date: e.registrationClose }] : []),
    ...e.examDates,
  ];
  const nextDated = dates.filter((d) => isIso(d.date) && parseDayKey(d.date).getTime() >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const left = nextDated ? daysBetween(today, parseDayKey(nextDated.date).getTime()) : null;
  return (
    <Card accent={e.sector === 'public' ? '#9673CE' : '#E6A14E'}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-ink-soft">{'★'.repeat(Math.max(0, 6 - e.priority))} {e.sector === 'public' ? 'Concours public' : 'Privé / études'}</div>
          <div className="text-lg font-bold leading-snug">{e.name}</div>
        </div>
        {left !== null && (
          <div className={cx('shrink-0 rounded-2xl px-3 py-2 text-center', left <= 30 ? 'bg-fin/15 text-fin' : left <= 90 ? 'bg-logique/15 text-[#b5741f]' : 'bg-slate-100 dark:bg-white/5')}>
            <div className="text-xl font-extrabold leading-none">J−{left}</div>
            <div className="text-[10px] font-semibold uppercase">{nextDated!.label.slice(0, 18)}</div>
          </div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {e.dateStatus === 'confirmee' && <Badge color="#16a34a">Dates confirmées</Badge>}
        {e.dateStatus === 'estimation' && <Badge color="#b7791f">Dates estimées — à vérifier</Badge>}
        {e.dateStatus === 'inconnue' && <Badge color="#64748b">Dates non publiées</Badge>}
        <Badge color="#64748b">Vérifié le : {e.lastVerified ? formatDateFr(e.lastVerified) : 'jamais'}</Badge>
      </div>
      {dates.length > 0 && (
        <div className="mt-3 space-y-1 text-sm">
          {dates.map((d, i) => (
            <div key={i} className="flex justify-between gap-3">
              <span className="muted">{d.label}</span>
              <span className="text-right font-medium">{fmt(d.date)}</span>
            </div>
          ))}
        </div>
      )}
      {e.conditions && <div className="mt-3 text-sm"><span className="font-semibold">Conditions : </span>{e.conditions}</div>}
      {e.location && <div className="mt-1 text-sm"><span className="font-semibold">Lieu : </span>{e.location}</div>}
      {e.notes && <div className="muted mt-2 text-xs">{e.notes}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {e.officialUrl && <a href={e.officialUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-300 px-3 text-sm font-semibold dark:border-white/20">Site officiel ↗</a>}
        <select className="input !w-auto !py-2 !text-sm" value={status || ''} onChange={(ev) => onStatus(ev.target.value as ApplicationStatus['status'])} aria-label="Statut de candidature">
          <option value="" disabled>Statut de ma candidature…</option>
          {STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
    </Card>
  );
}
