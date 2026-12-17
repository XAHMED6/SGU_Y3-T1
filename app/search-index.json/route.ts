/* Static search index, generated at build time from the same content data
   and fetched lazily by /search only — so the home page stays light.
   Entries: subjects, lessons, explanation sections (full Arabic body),
   and important questions (question + model answer). */
import { subjects } from '@/lib/content';

export const dynamic = 'force-static';

export interface SearchEntry {
  t: 'subject' | 'lesson' | 'section' | 'question';
  s: string;        // subject id
  st: string;       // subject title (Arabic)
  c: string;        // subject cover color
  l: number;        // lesson index (-1 for subject)
  lt: string;       // lesson title
  sec: number;      // section index (-1 when n/a)
  q: number;        // important-question index (-1 when n/a)
  title: string;
  text: string;
}

const stripMd = (t: string) => (t || '').replace(/\*\*/g, '').replace(/`/g, '');

export function GET() {
  const entries: SearchEntry[] = [];
  for (const s of subjects) {
    entries.push({
      t: 'subject', s: s.id, st: s.titleAr, c: s.color, l: -1, lt: '', sec: -1, q: -1,
      title: s.titleAr, text: `${s.code} ${s.titleEn}`,
    });
    for (const l of s.lectures) {
      entries.push({
        t: 'lesson', s: s.id, st: s.titleAr, c: s.color, l: l.index, lt: l.titleAr,
        sec: -1, q: -1, title: l.titleAr, text: l.titleEn || '',
      });
      l.sections.forEach((sec, i) => {
        entries.push({
          t: 'section', s: s.id, st: s.titleAr, c: s.color, l: l.index, lt: l.titleAr,
          sec: i, q: -1, title: sec.title,
          text: stripMd(`${sec.titleEn || ''} ${sec.bodyAr || ''} ${(sec.points || []).join(' ')}`),
        });
      });
      (l.important || []).forEach((imp, i) => {
        entries.push({
          t: 'question', s: s.id, st: s.titleAr, c: s.color, l: l.index, lt: l.titleAr,
          sec: -1, q: i, title: imp.q, text: stripMd(imp.a || ''),
        });
      });
    }
  }
  return Response.json({ version: 1, entries });
}
