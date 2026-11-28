/** Contenus intégrés : référentiel, première semaine, calendrier. */
import week01 from '../../chatgpt/WEEK_01.json';
import curriculumJson from '../../chatgpt/CURRICULUM.json';
import calendarJson from '../../chatgpt/CALENDAR.json';
import { ContentPackSchema, CurriculumSchema, CalendarPackSchema, type ContentPack, type Curriculum, type CalendarEvent } from '../core/schema';
import { registerSubject } from '../core/subjects';

export const BUILTIN_PACKS: ContentPack[] = [ContentPackSchema.parse(week01)];
export const CURRICULUM: Curriculum = CurriculumSchema.parse(curriculumJson);
export const BUILTIN_CALENDAR: CalendarEvent[] = CalendarPackSchema.parse(calendarJson).events;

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
