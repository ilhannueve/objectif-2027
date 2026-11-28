/** Textes à copier dans ChatGPT. Aucun accès automatique à ChatGPT : l'utilisateur colle lui-même. */
import type { Attempt, Exercise, Page, Progress, Session } from './schema';
import { formatDuration, formatDateFr, dayKey } from './dates';
import { sumSeconds } from './time';
import { subjectName } from './subjects';
import { sessionScore } from './stats';

export function blocksToText(page: Page, max = 2500): string {
  const parts: string[] = [];
  for (const b of page.blocks) {
    switch (b.type) {
      case 'heading': parts.push(`## ${b.text}`); break;
      case 'paragraph': parts.push(b.text); break;
      case 'definition': parts.push(`${b.term} : ${b.text}`); break;
      case 'callout': parts.push(`${b.title ? b.title + ' — ' : ''}${b.text}`); break;
      case 'example': parts.push(`Exemple${b.title ? ' (' + b.title + ')' : ''} : ${b.text}`); break;
      case 'list': parts.push(b.items.map((i) => `- ${i}`).join('\n')); break;
      case 'formula': parts.push(`${b.expr}${b.explanation ? ' — ' + b.explanation : ''}`); break;
      case 'author': parts.push(`${b.name} : ${b.idea}`); break;
      case 'case': parts.push(`${b.name} : ${b.principle}`); break;
      default: break;
    }
  }
  const t = parts.join('\n\n');
  return t.length > max ? t.slice(0, max) + '\n[…extrait tronqué]' : t;
}

export function exerciseToText(ex: Exercise): string {
  switch (ex.type) {
    case 'mcq': return `${ex.question}\n${ex.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n')}${ex.multiple ? '\n(plusieurs réponses possibles)' : ''}`;
    case 'truefalse': return `Vrai ou faux : ${ex.statement}`;
    case 'fill': return `${ex.instructions || 'Compléter'} : ${ex.text.replace(/\[\[[^\]]+\]\]/g, '_____')}`;
    case 'match': return `Associer :\n${ex.pairs.map((p) => `- ${p.left}`).join('\n')}\navec :\n${ex.pairs.map((p) => `- ${p.right}`).join('\n')}`;
    case 'order': return `${ex.instructions}\n${ex.items.map((i) => `- ${i}`).join('\n')}`;
    case 'numeric': return ex.question;
    case 'open': return `${ex.prompt}${ex.document ? '\n\nDocument :\n' + ex.document : ''}`;
    case 'flashcard': return `Carte : ${ex.front}`;
  }
}

export function answerToText(ex: Exercise, answer: unknown): string {
  if (answer === undefined || answer === null) return '(pas encore de réponse)';
  switch (ex.type) {
    case 'mcq': return ((answer as number[]) || []).map((i) => `${String.fromCharCode(65 + i)}. ${ex.options[i]}`).join(' ; ') || '(aucune case cochée)';
    case 'truefalse': return answer ? 'Vrai' : 'Faux';
    case 'fill': return ((answer as string[]) || []).map((a, i) => `trou ${i + 1} : ${a || '—'}`).join(' ; ');
    case 'match': return ((answer as (number | null)[]) || []).map((r, i) => `${ex.pairs[i].left} → ${r === null || r === undefined ? '—' : ex.pairs[r].right}`).join(' ; ');
    case 'order': return ((answer as string[]) || []).join(' → ');
    case 'numeric': return String(answer);
    case 'open': return String(answer);
    case 'flashcard': return String(answer);
  }
}

const HEADER = 'Tu es mon professeur particulier pour la préparation des concours administratifs (priorité : INET, administrateur territorial) et des examens d’admission (TAGE MAGE, Score IAE Message, TOEIC). Je suis étudiant en économie-gestion, en alternance.';

export interface AskContext {
  session?: Session;
  page?: Page;
  exercise?: Exercise;
  answer?: unknown;
  correct?: boolean | null;
  difficulty: string;
  progress: Progress;
}

export function askTeacherPrompt(c: AskContext): string {
  const lines: string[] = [HEADER, ''];
  if (c.session) {
    lines.push(`Matière : ${subjectName(c.session.subject)}`);
    lines.push(`Séance : ${c.session.title} (semaine ${c.session.week})`);
    const secs = sumSeconds(c.progress.timeEntries, { sessionId: c.session.id });
    lines.push(`Temps passé sur la séance : ${formatDuration(secs)} (prévu : ${c.session.durationMin} min)`);
  }
  if (c.page) {
    lines.push(`Page : ${c.page.title}`);
    if (c.session) {
      const ps = sumSeconds(c.progress.timeEntries, { sessionId: c.session.id, pageId: c.page.id });
      lines.push(`Temps sur la page : ${formatDuration(ps)} (prévu : ${c.page.durationMin} min)`);
    }
  }
  if (c.exercise) {
    lines.push('', 'Exercice :', exerciseToText(c.exercise));
    lines.push('', `Ma réponse : ${answerToText(c.exercise, c.answer)}`);
    if (c.correct === true) lines.push('Correction automatique : réponse juste.');
    if (c.correct === false) lines.push('Correction automatique : réponse inexacte.');
  } else if (c.page) {
    lines.push('', 'Extrait du cours :', blocksToText(c.page, 1800));
  }
  lines.push('', `Ma difficulté : ${c.difficulty.trim() || '(non précisée)'}`);
  lines.push('', 'Explique-moi pas à pas le raisonnement, vérifie ma compréhension par 2 ou 3 questions, puis propose un exercice d’entraînement de niveau concours. Signale toute référence à vérifier.');
  return lines.join('\n');
}

export function sessionAnalysisPrompt(session: Session, p: Progress, difficulty = ''): string {
  const lines: string[] = [HEADER, '', `Analyse de ma séance : « ${session.title} » — ${subjectName(session.subject)}, semaine ${session.week}.`];
  const secs = sumSeconds(p.timeEntries, { sessionId: session.id });
  const sp = p.sessions[session.id];
  lines.push(`Temps réel : ${formatDuration(secs)} pour ${session.durationMin} min prévues. Statut : ${sp?.status || 'non commencée'}.`);
  lines.push('', 'Temps par page :');
  for (const pg of session.pages) {
    lines.push(`- ${pg.title} : ${formatDuration(sumSeconds(p.timeEntries, { sessionId: session.id, pageId: pg.id }))} / ${pg.durationMin} min prévues`);
  }
  const sc = sessionScore(p, session.id);
  lines.push('', `Score aux exercices corrigés automatiquement : ${sc.score === null ? 'aucun exercice fait' : Math.round(sc.score * 100) + ' % sur ' + sc.n + ' exercice(s)'}`);
  const exById = new Map<string, Exercise>();
  for (const pg of session.pages) for (const b of pg.blocks) if (b.type === 'exercise') exById.set(b.exercise.id, b.exercise);
  const atts = p.attempts.filter((a) => a.sessionId === session.id);
  if (atts.length) {
    lines.push('', 'Détail de mes réponses (dans l’ordre) :');
    for (const a of atts) {
      const ex = exById.get(a.exerciseId);
      if (!ex) continue;
      const verdict = a.correct === null ? 'réponse ouverte, à corriger' : a.correct ? 'juste' : 'faux';
      lines.push(`\n[${a.exerciseId}] (${verdict})\n${exerciseToText(ex)}\n→ Ma réponse : ${answerToText(ex, a.answer)}`);
    }
  }
  const levels = session.notions.map((n) => `${n} : niveau ${p.notions[n]?.level ?? 0}/3`);
  if (levels.length) lines.push('', 'Mon auto-évaluation des notions (0 non étudié → 3 maîtrisé) :', ...levels.map((l) => '- ' + l));
  if (difficulty || sp?.difficulty) lines.push('', `Difficultés ressenties : ${difficulty || sp?.difficulty}`);
  lines.push('', 'Merci de : 1) corriger mes réponses ouvertes avec une note indicative et des conseils ; 2) identifier mes erreurs de raisonnement ; 3) me poser 3 questions de vérification ; 4) proposer des ajustements pour la prochaine séance ; 5) si utile, générer une séance complémentaire au format JSON « content » conforme à CONTENT_SCHEMA.json.');
  return lines.join('\n');
}

export function weeklyReportText(p: Progress, sessions: Session[], from: number, to: number, label: string): string {
  const secs = sumSeconds(p.timeEntries, { from, to });
  const done = sessions.filter((s) => {
    const c = p.sessions[s.id]?.completedAt;
    return c && c >= from && c < to;
  });
  const bySubject = new Map<string, number>();
  for (const e of p.timeEntries) if (e.start >= from && e.start < to) bySubject.set(e.subject || 'libre', (bySubject.get(e.subject || 'libre') || 0) + e.seconds);
  const atts = p.attempts.filter((a) => a.at >= from && a.at < to && a.score !== null);
  const rate = atts.length ? Math.round((atts.reduce((s, a) => s + (a.score || 0), 0) / atts.length) * 100) : null;
  const lines = [
    HEADER,
    '',
    `Bilan ${label} (${formatDateFr(from)} → ${formatDateFr(to - 1)}) :`,
    `- Temps de travail total : ${formatDuration(secs)}`,
    `- Séances terminées : ${done.length}${done.length ? ' (' + done.map((s) => s.title).join(' ; ') + ')' : ''}`,
    `- Réussite moyenne aux exercices corrigés : ${rate === null ? 'n.c.' : rate + ' %'} sur ${atts.length} tentative(s)`,
    '- Temps par matière :',
    ...[...bySubject.entries()].map(([k, v]) => `  • ${subjectName(k)} : ${formatDuration(v)}`),
  ];
  const fragile = Object.values(p.notions).filter((n) => n.consulted && n.level <= 1).map((n) => n.notionId);
  if (fragile.length) lines.push(`- Notions fragiles (niveau ≤ 1) : ${fragile.join(', ')}`);
  const openAns = p.attempts.filter((a) => a.at >= from && a.at < to && a.correct === null && a.type === 'open');
  if (openAns.length) lines.push(`- Réponses rédigées à corriger : ${openAns.length} (export détaillé disponible par séance)`);
  lines.push('', 'Analyse ce bilan avec bienveillance, sans me culpabiliser, et propose-moi le programme de la semaine suivante (au format JSON « content » si je te le demande).');
  return lines.join('\n');
}

export function attemptLine(a: Attempt): string {
  return `${dayKey(a.at)} ${a.exerciseId} ${a.correct === null ? 'ouvert' : a.correct ? 'juste' : 'faux'}`;
}
