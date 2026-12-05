import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Button, Card, Modal, SectionTitle, cx } from '../components/ui';
import { daysBetween, dayKey, formatDateFr, parseDayKey, startOfDay } from '../core/dates';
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

const DATE_STATUS: Record<CalendarEvent['dateStatus'], [string, string]> = {
  confirmee: ['Date confirmée', '#16a34a'],
  estimation: ['Date prévisionnelle', '#b7791f'],
  inconnue: ['Calendrier non publié', '#64748b'],
};
const REG: Record<NonNullable<CalendarEvent['registrationState']>, [string, string]> = {
  'non-publie': ['Inscriptions : calendrier non publié', '#64748b'],
  'a-venir': ['Inscriptions à venir', '#5189D5'],
  ouverte: ['Inscription ouverte', '#16a34a'],
  cloturee: ['Inscription clôturée', '#D77878'],
};

const isIso = (d?: string) => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d);

export function Calendrier() {
  const { calendar, progress, update, now } = useStore();
  const [edit, setEdit] = useState<CalendarEvent | null>(null);
  const today = startOfDay(now);
  const todayKey = dayKey(now);
  const list = calendar.slice().sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name));
  const reminders = calendar.flatMap((e) => [
    ...(e.registrationOpen ? [{ e, l: 'Ouverture des inscriptions', d: e.registrationOpen }] : []),
    ...(e.registrationClose ? [{ e, l: 'Clôture des inscriptions', d: e.registrationClose }] : []),
    ...e.examDates.filter((x) => isIso(x.date)).map((x) => ({ e, l: x.label, d: x.date })),
  ]).filter((x) => x.d >= todayKey && daysBetween(today, parseDayKey(x.d).getTime()) <= 45);

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">📅 Calendrier des concours 2027</h1>
        <p className="muted mt-1">Les deux préparations principales. Aucune date n’est inventée : chaque date indique son statut. Modifiez-les dès la publication officielle ou importez une mise à jour préparée avec ChatGPT.</p>
      </header>

      {reminders.length > 0 && (
        <Card className="border-2 border-fin/30">
          <div className="font-bold text-fin">🔔 Rappels (moins de 45 jours)</div>
          {reminders.map((r, i) => <div key={i} className="text-sm">J−{daysBetween(today, parseDayKey(r.d).getTime())} · {r.e.name} : {r.l} ({formatDateFr(r.d)})</div>)}
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((e) => <EventCard key={e.id} e={e} today={today} status={progress.applications[e.id]?.status} onEdit={() => setEdit(e)} onStatus={(status) => update((p) => ({ ...p, applications: { ...p.applications, [e.id]: { eventId: e.id, status } } }))} />)}
      </div>

      <section>
        <SectionTitle action={<Link to="/partiels" className="text-sm font-semibold text-eco">Gérer →</Link>}>Examens universitaires (distincts des concours)</SectionTitle>
        <Card className="!p-2">
          {progress.uniExams.slice().sort((a, b) => a.date.localeCompare(b.date)).map((u) => (
            <div key={u.id} className={cx('flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-3 text-sm last:border-0 dark:border-white/5', u.date < todayKey && 'opacity-50')}>
              <span className="font-medium">{u.subject}{u.kind === 'oral' ? ' (oral)' : ''}</span>
              <span className="muted">{formatDateFr(u.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {u.start ? `${u.start}${u.end ? '–' + u.end : ''}` : 'horaire à compléter'}</span>
            </div>
          ))}
        </Card>
      </section>
      {edit && <EditEvent e={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function EventCard({ e, today, status, onStatus, onEdit }: { e: CalendarEvent; today: number; status?: ApplicationStatus['status']; onStatus: (s: ApplicationStatus['status']) => void; onEdit: () => void }) {
  const dates = [...(e.registrationOpen ? [{ label: 'Ouverture des inscriptions', date: e.registrationOpen }] : []), ...(e.registrationClose ? [{ label: 'Clôture des inscriptions', date: e.registrationClose }] : []), ...e.examDates];
  const next = dates.filter((d) => isIso(d.date) && parseDayKey(d.date).getTime() >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const left = next ? daysBetween(today, parseDayKey(next.date).getTime()) : null;
  const [ds, dc] = DATE_STATUS[e.dateStatus];
  const reg = e.registrationState ? REG[e.registrationState] : null;
  return (
    <Card accent={e.exam === 'bdf' ? '#1F5FA8' : '#9673CE'}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-lg font-bold leading-snug">{e.name}</div>
        {left !== null && <div className="shrink-0 rounded-2xl bg-slate-100 px-3 py-2 text-center dark:bg-white/5"><div className="text-xl font-extrabold">J−{left}</div><div className="text-[10px] font-semibold uppercase">{next!.label.slice(0, 20)}</div></div>}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Badge color={dc}>{ds}</Badge>
        {reg && <Badge color={reg[1]}>{reg[0]}</Badge>}
        <Badge color="#64748b">Vérifié le : {e.lastVerified ? formatDateFr(e.lastVerified) : 'jamais'}</Badge>
      </div>
      <div className="mt-3 space-y-1 text-sm">
        {dates.map((d, i) => <div key={i} className="flex justify-between gap-3"><span className="muted">{d.label}</span><span className="text-right font-medium">{isIso(d.date) ? formatDateFr(d.date) : d.date}</span></div>)}
      </div>
      {([['Conditions d’accès', e.conditions], ['Diplômes requis', e.diplomas], ['Programme', e.program], ['Nombre de postes', e.posts], ['Lieu', e.location]] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => <div key={k} className="mt-2 text-sm"><span className="font-semibold">{k} : </span>{v}</div>)}
      {e.notes && <div className="muted mt-2 text-xs">{e.notes}</div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {e.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-300 px-3 text-sm font-semibold dark:border-white/20">{l.label} ↗</a>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select className="input !w-auto !py-2 !text-sm" value={status || ''} onChange={(ev) => onStatus(ev.target.value as ApplicationStatus['status'])} aria-label="Statut de candidature">
          <option value="" disabled>Statut de ma candidature…</option>
          {STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Button variant="soft" onClick={onEdit}>✎ Modifier les dates</Button>
      </div>
    </Card>
  );
}

function EditEvent({ e, onClose }: { e: CalendarEvent; onClose: () => void }) {
  const { update } = useStore();
  const [f, setF] = useState<CalendarEvent>(JSON.parse(JSON.stringify(e)));
  return (
    <Modal open onClose={onClose} title={`Modifier — ${e.name}`} wide>
      <div className="space-y-3 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="font-semibold">Ouverture des inscriptions<input type="date" className="input mt-1" value={f.registrationOpen || ''} onChange={(x) => setF({ ...f, registrationOpen: x.target.value || undefined })} /></label>
          <label className="font-semibold">Clôture des inscriptions<input type="date" className="input mt-1" value={f.registrationClose || ''} onChange={(x) => setF({ ...f, registrationClose: x.target.value || undefined })} /></label>
          <label className="font-semibold">Statut des dates<select className="input mt-1" value={f.dateStatus} onChange={(x) => setF({ ...f, dateStatus: x.target.value as CalendarEvent['dateStatus'] })}><option value="confirmee">Confirmée</option><option value="estimation">Prévisionnelle</option><option value="inconnue">Non publiée</option></select></label>
          <label className="font-semibold">Inscriptions<select className="input mt-1" value={f.registrationState || 'non-publie'} onChange={(x) => setF({ ...f, registrationState: x.target.value as CalendarEvent['registrationState'] })}><option value="non-publie">Non publié</option><option value="a-venir">À venir</option><option value="ouverte">Ouverte</option><option value="cloturee">Clôturée</option></select></label>
          <label className="font-semibold">Date de dernière vérification<input type="date" className="input mt-1" value={f.lastVerified || ''} onChange={(x) => setF({ ...f, lastVerified: x.target.value || null })} /></label>
          <label className="font-semibold">Nombre de postes<input className="input mt-1" value={f.posts || ''} onChange={(x) => setF({ ...f, posts: x.target.value })} /></label>
        </div>
        <div className="font-semibold">Épreuves (date AAAA-MM-JJ, ou texte si non publiée)</div>
        {f.examDates.map((d, i) => (
          <div key={i} className="flex gap-2">
            <input className="input" value={d.label} onChange={(x) => setF({ ...f, examDates: f.examDates.map((y, j) => (j === i ? { ...y, label: x.target.value } : y)) })} />
            <input className="input !w-48" value={d.date} onChange={(x) => setF({ ...f, examDates: f.examDates.map((y, j) => (j === i ? { ...y, date: x.target.value } : y)) })} />
            <button className="text-rose-600" onClick={() => setF({ ...f, examDates: f.examDates.filter((_, j) => j !== i) })}>✕</button>
          </div>
        ))}
        <Button variant="soft" onClick={() => setF({ ...f, examDates: [...f.examDates, { label: 'Nouvelle épreuve', date: 'Calendrier non publié' }] })}>+ Épreuve</Button>
        {([['conditions', 'Conditions d’accès'], ['diplomas', 'Diplômes requis'], ['program', 'Programme'], ['notes', 'Notes']] as const).map(([k, l]) => (
          <label key={k} className="block font-semibold">{l}<textarea className="input mt-1" rows={2} value={f[k] || ''} onChange={(x) => setF({ ...f, [k]: x.target.value })} /></label>
        ))}
        <Button onClick={() => { update((p) => ({ ...p, calendarOverrides: [...p.calendarOverrides.filter((x) => x.id !== f.id), f] })); onClose(); }}>Enregistrer</Button>
      </div>
    </Modal>
  );
}
