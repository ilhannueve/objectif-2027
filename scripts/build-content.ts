/**
 * Compile les contenus TypeScript (content-src/) en fichiers JSON pour l'application et pour ChatGPT,
 * et génère les schémas JSON à partir des schémas zod (src/core/schema.ts).
 * Usage : npm run content
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { ContentPackSchema, CurriculumSchema, CalendarPackSchema, ProgressSchema, formatZodError, CONTENT_SCHEMA_VERSION } from '../src/core/schema';
import { checkPackIntegrity } from '../src/core/merge';
import { buildWeek01, buildExample } from '../content-src/week01';
import { buildSocle } from '../content-src/socle';
import { curriculum } from '../content-src/curriculum';
import { calendar } from '../content-src/calendar';
import { progressExample } from '../content-src/progress-example';
import { libraryBase } from '../content-src/library';
import { LibraryPackSchema } from '../src/core/schema';
import { CatalogueSchema, PersoSchema } from '../src/core/masters';
import { BUILTIN_MASTERS } from '../src/content/masters';
import { readFileSync } from 'node:fs';
import { adaptPack, simulateImport, EXPECTED, ProgrammeSchema } from '../src/core/prepa';
import { enrichSessions, buildCalendrier, calendrierStats, CalendrierSchema } from '../src/core/ecrits';

const OUT = new URL('../chatgpt/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const write = (name: string, data: unknown) => writeFileSync(new URL(name, OUT), JSON.stringify(data, null, 2) + '\n');

function check<T>(label: string, schema: { safeParse: (d: unknown) => { success: boolean; error?: any; data?: T } }, data: unknown): T {
  const r = schema.safeParse(data);
  if (!r.success) {
    console.error(`✗ ${label} invalide :\n${formatZodError(r.error, 30)}`);
    process.exit(1);
  }
  return r.data as T;
}

const week = check('WEEK_01', ContentPackSchema, buildWeek01());
const socle = check('SOCLE_2027', ContentPackSchema, buildSocle());
const issues = [...checkPackIntegrity(week as any), ...checkPackIntegrity(socle as any)];
if (issues.length) {
  console.error('✗ WEEK_01 incohérent :\n' + issues.join('\n'));
  process.exit(1);
}
// Semaines 2 à 5 (pack ChatGPT) : adaptation, contrôle des comptes et simulation d'import
const prepaRaw = JSON.parse(readFileSync(new URL('../content-src/s02s05/pack.json', import.meta.url), 'utf8'));
const reperesRaw = JSON.parse(readFileSync(new URL('../content-src/s02s05/reperes-officiels.json', import.meta.url), 'utf8'));
const adapted = adaptPack(prepaRaw, reperesRaw);
for (const [k, v] of Object.entries(EXPECTED)) {
  if ((adapted.counts as any)[k] !== v) { console.error(`✗ S02–S05 : ${k} = ${(adapted.counts as any)[k]} (attendu ${v})`); process.exit(1); }
}
const prepa = check('PREPA_S02_S05', ContentPackSchema, adapted.pack);
const programme = check('PREPA_PROGRAMME', ProgrammeSchema, adapted.programme);
const prepaIssues = checkPackIntegrity(prepa as any);
if (prepaIssues.length) { console.error('✗ PREPA_S02_S05 incohérent :\n' + prepaIssues.join('\n')); process.exit(1); }
// Écrits 2027 : enrichissement des 21 cours CP27 (sans doublon) et calendrier daté de 175 jours
const ecritsRaw = JSON.parse(readFileSync(new URL('../content-src/ecrits2027/contenus.json', import.meta.url), 'utf8'));
const enriched = enrichSessions((prepa as any).sessions, ecritsRaw);
const twice = enrichSessions(enriched.sessions, ecritsRaw);
if (JSON.stringify(twice.sessions) !== JSON.stringify(enriched.sessions)) { console.error('✗ Écrits 2027 : un second import modifie le contenu'); process.exit(1); }
if (enriched.report.mismatches.length || enriched.report.created.length) { console.error('✗ Écrits 2027 : rapprochement impossible\n' + [...enriched.report.mismatches, ...enriched.report.created.map((c) => `cours absent ${c}`)].join('\n')); process.exit(1); }
(prepa as any).sessions = enriched.sessions;
(prepa as any).version = 2;
(prepa as any).title = 'Cap Prépa — semaines 2 à 5 et écrits 2027';
const recheck = checkPackIntegrity(check('PREPA_S02_S05 enrichi', ContentPackSchema, prepa) as any);
if (recheck.length) { console.error('✗ PREPA enrichi incohérent :\n' + recheck.join('\n')); process.exit(1); }
const calendrier = check('PREPA_CALENDRIER_2027', CalendrierSchema, buildCalendrier(ecritsRaw, (prepa as any).sessions));
const cst = calendrierStats(calendrier);
const want = { jours: 175, journees240: 149, dimanchesVides: 25, enrichissements: 21, blancs: 2 };
for (const [k, v] of Object.entries(want)) if ((cst as any)[k] !== v) { console.error(`✗ Calendrier : ${k} = ${(cst as any)[k]} (attendu ${v})`); process.exit(1); }
if (JSON.stringify(cst.reserves) !== '["2027-03-20"]') { console.error('✗ Calendrier : le 20 mars doit être le seul jour réservé'); process.exit(1); }
const sim = simulateImport([...(week as any).sessions, ...(socle as any).sessions], prepa as any);
if (sim.collisions.length) { console.error('✗ S02–S05 : collisions d’identifiants\n' + sim.collisions.map((c) => `${c.id} (${c.where})`).join('\n')); process.exit(1); }
const cur = check('CURRICULUM', CurriculumSchema, curriculum);
const known = new Set((cur as any).subjects.flatMap((s: any) => s.chapters.flatMap((c: any) => c.notions.map((n: any) => n.id))));
const subjects = new Set((cur as any).subjects.map((s: any) => s.id));
const unknown: string[] = [];
const allIds = [...(week as any).sessions, ...(socle as any).sessions, ...(prepa as any).sessions].flatMap((s: any) => s.pages.flatMap((p: any) => p.blocks.filter((b: any) => b.type === 'exercise').map((b: any) => b.exercise.id)));
const dup = allIds.filter((x: string, i: number) => allIds.indexOf(x) !== i);
if (dup.length) { console.error('✗ Identifiants d’exercices en double : ' + dup.join(', ')); process.exit(1); }
for (const s of [...(week as any).sessions, ...(socle as any).sessions, ...(prepa as any).sessions]) {
  if (!subjects.has(s.subject)) unknown.push(`matière inconnue ${s.subject} (${s.id})`);
  for (const n of s.notions) if (!known.has(n)) unknown.push(`notion inconnue ${n} (${s.id})`);
  for (const p of s.pages) for (const b of p.blocks) if (b.type === 'exercise') for (const n of b.exercise.notions) if (!known.has(n)) unknown.push(`notion inconnue ${n} (${b.exercise.id})`);
}
if (unknown.length) {
  console.error('✗ Références au référentiel invalides :\n' + [...new Set(unknown)].join('\n'));
  process.exit(1);
}
check('CALENDAR', CalendarPackSchema, calendar);
const example = check('CONTENT_EXAMPLE', ContentPackSchema, buildExample());
check('PROGRESS_EXAMPLE', ProgressSchema, progressExample);
const lib = check('LIBRARY_BASE', LibraryPackSchema, libraryBase);

write('WEEK_01.json', week);
write('SOCLE_2027.json', socle);
write('PREPA_S02_S05.json', prepa);
write('PREPA_S02_S05_PROGRAMME.json', programme);
write('PREPA_CALENDRIER_2027.json', calendrier);
write('PREPA_S02_S05_SIMULATION.json', { date: '2026-12-27', ...adapted.counts, ajoutees: sim.added.length, inchangees: sim.unchanged.length, collisions: sim.collisions, ressemblances: sim.similar });
write('CURRICULUM.json', cur);
write('CALENDAR.json', calendar);
write('CONTENT_EXAMPLE.json', example);
write('PROGRESS_EXAMPLE.json', progressExample);
write('LIBRARY_BASE.json', lib);
write('LIBRARY_SCHEMA.json', { ...zodToJsonSchema(LibraryPackSchema, { name: 'LibraryPack', $refStrategy: 'none' }), title: 'Objectif 2027 — bibliothèque (QCM, flashcards, cours, ressources, dossiers)' });
write('CONTENT_SCHEMA.json', { ...zodToJsonSchema(ContentPackSchema, { name: 'ContentPack', $refStrategy: 'none' }), title: `Objectif 2027 — pack de cours (schemaVersion ${CONTENT_SCHEMA_VERSION})` });
write('MASTERS_SCHEMA.json', { ...zodToJsonSchema(CatalogueSchema, { name: 'MastersCatalogue', $refStrategy: 'none' }), title: 'Cap Prépa — catalogue Masters et IAE (format cap-prepa.masters, version 1)' });
write('MASTERS_CATALOGUE_2027.json', BUILTIN_MASTERS);
write('MASTERS_PERSO_SCHEMA.json', { ...zodToJsonSchema(PersoSchema, { name: 'MastersPerso', $refStrategy: 'none' }), title: 'Cap Prépa — sauvegarde personnelle Masters (ne pas versionner)' });
write('PROGRESS_SCHEMA.json', { ...zodToJsonSchema(ProgressSchema, { name: 'Progress', $refStrategy: 'none' }), title: 'Objectif 2027 — export de progression' });

const s = (week as any).sessions;
const pages = s.reduce((a: number, x: any) => a + x.pages.length, 0);
const exos = s.reduce((a: number, x: any) => a + x.pages.reduce((b: number, p: any) => b + p.blocks.filter((bl: any) => bl.type === 'exercise').length, 0), 0);
console.log(`✓ WEEK_01 : ${s.length} séances, ${pages} pages, ${exos} exercices, ${s.reduce((a: number, x: any) => a + x.durationMin, 0)} min`);
console.log(`✓ SOCLE_2027 : ${(socle as any).sessions.length} séances`);
console.log(`✓ PREPA_S02_S05 : ${JSON.stringify(adapted.counts)} · ${sim.similar.length} ressemblance(s) avec l’existant, 0 collision`);
console.log(`✓ ÉCRITS 2027 : ${enriched.report.enriched.length} cours enrichis, ${cst.blancs} examens blancs, ${cst.jours} jours (${cst.journees240} × 240 min, ${cst.dimanchesVides} dimanches libres, réservé : ${cst.reserves.join(', ')}), ${cst.heures} h`);
console.log(`✓ MASTERS : ${BUILTIN_MASTERS.formations.length} fiches intégrées`);
console.log(`✓ CURRICULUM : ${known.size} notions · CALENDAR : ${calendar.events.length} entrées · schémas générés`);
