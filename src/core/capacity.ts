import type { Availability } from './schema';
import { parseDayKey, weekdayIndex } from './dates';

/** Minutes disponibles un jour donné : exception datée si elle existe, sinon disponibilité hebdomadaire. */
export function capacityOf(av: Availability, date: string): number {
  const ex = av.exceptions.find((e) => e.date === date);
  if (ex) return ex.minutes;
  return av.weekly[weekdayIndex(parseDayKey(date))] ?? 0;
}
