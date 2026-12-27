/** Contenus intégrés : référentiel, première semaine, calendrier. */
import week01 from '../../chatgpt/WEEK_01.json';
import socle from '../../chatgpt/SOCLE_2027.json';
import curriculumJson from '../../chatgpt/CURRICULUM.json';
import calendarJson from '../../chatgpt/CALENDAR.json';
import libraryJson from '../../chatgpt/LIBRARY_BASE.json';
import prepaJson from '../../chatgpt/PREPA_S02_S05.json';
import programmeJson from '../../chatgpt/PREPA_S02_S05_PROGRAMME.json';
import { ProgrammeSchema, type Programme } from '../core/prepa';
import calendrierJson from '../../chatgpt/PREPA_CALENDRIER_2027.json';
import { CalendrierSchema, type Calendrier } from '../core/ecrits';
import { ContentPackSchema, CurriculumSchema, CalendarPackSchema, LibraryPackSchema, type LibraryItems, type ContentPack, type Curriculum, type CalendarEvent } from '../core/schema';
import { registerSubject } from '../core/subjects';

export const BUILTIN_PACKS: ContentPack[] = [ContentPackSchema.parse(week01), ContentPackSchema.parse(socle), ContentPackSchema.parse(prepaJson)];
export const PROGRAMME: Programme = ProgrammeSchema.parse(programmeJson);
export const CALENDRIER: Calendrier = CalendrierSchema.parse(calendrierJson);
/** Consigne ChatGPT fournie par le dossier écrits 2027, par cours. */
export const CHAT_PROMPTS: Record<string, string> = Object.fromEntries([
  ...Object.values(CALENDRIER.modules).map((m) => [m.sessionId, m.prompt] as const),
  ...CALENDRIER.blancs.map((b) => [b.id, b.prompt] as const),
]);
export const CURRICULUM: Curriculum = CurriculumSchema.parse(curriculumJson);
export const BUILTIN_CALENDAR: CalendarEvent[] = CalendarPackSchema.parse(calendarJson).events;
const libPack = LibraryPackSchema.parse(libraryJson);
export const BUILTIN_LIBRARY: LibraryItems = { subjects: [], courses: [], questions: [], cards: [], resources: [], dossiers: [], files: [], ...libPack.items } as LibraryItems;
export const BUILTIN_IDS = new Set(Object.entries(BUILTIN_LIBRARY).flatMap(([c, arr]) => (arr as { id: string }[]).map((x) => `${c}:${x.id}`)));

for (const s of CURRICULUM.subjects) registerSubject(s.id, s.group, s.name);

export const NOTION_INDEX = new Map<string, { id: string; name: string; subject: string; chapter: string; exams: string[] }>();
for (const s of CURRICULUM.subjects)
  for (const c of s.chapters) for (const n of c.notions) NOTION_INDEX.set(n.id, { id: n.id, name: n.name, subject: s.id, chapter: c.id, exams: n.exams });

export function notionName(id: string): string {
  return NOTION_INDEX.get(id)?.name || id;
}

export function examName(id: string): string {
  return CURRICULUM.exams.find((e) => e.id === id)?.name || id;
}
