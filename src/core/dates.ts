/** Utilitaires de dates en heure locale (l'iPad de l'utilisateur). */
export const DAY_MS = 86_400_000;
export const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export function dayKey(ts: number | Date): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** 0 = lundi … 6 = dimanche */
export function weekdayIndex(ts: number | Date): number {
  return (new Date(ts).getDay() + 6) % 7;
}

export function startOfDay(ts: number | Date): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function addDays(ts: number, n: number): number {
  const d = new Date(ts);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

export function startOfWeek(ts: number | Date): number {
  const s = startOfDay(ts);
  return addDays(s, -weekdayIndex(s));
}

export function startOfMonth(ts: number | Date): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function daysBetween(a: number, b: number): number {
  return Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS);
}

/** Date (début de journée) d'une séance selon semaine/jour et date de début de préparation. */
export function sessionDate(startDate: string, week: number, day: number): number {
  const start = startOfWeek(parseDayKey(startDate));
  return addDays(start, (week - 1) * 7 + (day - 1));
}

export function formatDuration(totalSeconds: number, withSeconds = false): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (withSeconds) {
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
  }
  if (h === 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, '0')}`;
}

export function formatDateFr(ts: number | string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  const d = typeof ts === 'string' ? (ts.length === 10 ? parseDayKey(ts) : new Date(ts)) : new Date(ts);
  return d.toLocaleDateString('fr-FR', opts);
}
