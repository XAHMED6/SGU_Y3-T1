// Narration script builder: turns a lesson's Arabic detailed explanation into
// sentence-mapped display/spoken pairs for karaoke playback (recorded audio or
// device TTS). Spoken text is natural Egyptian dialect, grammar-safe: only
// phrase-level conversions that cannot break sentence structure are applied
// (word-substitution dialect conversion was proven to corrupt grammar), plus
// a term-pronunciation dictionary and spoken forms for numbers/symbols.
import { NARR_TERMS, NARR_EXTRA } from './narration-data';

export type SentenceKind = 'title' | 'p' | 'trap' | 'example' | 'note' | 'extra';
export interface NarrSentence { display: string; spoken: string; kind: SentenceKind }
export interface NarrParagraph { kind: SentenceKind; sentences: NarrSentence[] }
export interface NarrSection {
  title: string;
  titleSentence: NarrSentence;
  paragraphs: NarrParagraph[];
  enrichment: NarrSentence[] | null;
  points: string[];
  diagramAfter: number;
  table: { head: string[]; rows: string[][] } | null;
}
export interface NarrSectionInput {
  title: string; bodyAr: string; points?: string[];
  paras?: { kind: string; text: string }[];
  diagramAfter?: number;
  table?: { head: string[]; rows: string[][] } | null;
  enrichment?: string | null;
}
export interface NarrBuildOptions { subjectId?: string; lectureIndex?: number; kind?: 'lecture' | 'lab' }

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function splitSentences(text: string): string[] {
  let s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return [];
  s = s.replace(/\be\.g\./gi, 'eg').replace(/\bi\.e\./gi, 'ie')
    .replace(/(\d)\.(\d)/g, '$1$2');
  const parts = s.match(/[^.!؟?…]+(?:[.!؟?…]+["»)]*)?/g) || [s];
  return parts.map((p) => p.replace(//g, '.').trim())
    .filter((p) => p.replace(/[^\p{L}\p{N}]/gu, '').length > 1);
}

// Trap/example/note classification — same rules as the HTML version, so a
// passing mention later in the paragraph does not mislabel the whole thing.
export function classifyPoint(p: string): SentenceKind {
  const s = String(p || '').trim();
  if (/^⚠️?\s*/.test(s)) return 'trap';
  if (/^(فخ امتحان|تنبيه مهم|احذر|خد بالك)[\s:：]/i.test(s)) return 'trap';
  if (/(^|\s)فخ امتحان\s*[:：]/.test(s)) return 'trap';
  if (/^(ملحوظة|note)\b[\s:：]/i.test(s)) return 'note';
  if (/^(مثال|example)\b[\s:：]/i.test(s)) return 'example';
  return 'p';
}

/* ---- numbers -> spoken Egyptian Arabic words ---- */
const ONES = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة',
  'عشرة', 'حداشر', 'اتناشر', 'تلتاشر', 'أربعتاشر', 'خمستاشر', 'ستاشر', 'سبعتاشر', 'تمنتاشر', 'تسعتاشر'];
const TENS = ['', '', 'عشرين', 'تلاتين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
const HUNDREDS = ['', 'مية', 'ميتين', 'تلتمية', 'ربعمية', 'خمسمية', 'ستمية', 'سبعمية', 'تمنمية', 'تسعمية'];
function under1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100, parts: string[] = [];
  if (h) parts.push(HUNDREDS[h]);
  if (r) {
    if (r < 20) parts.push(ONES[r]);
    else {
      const t = Math.floor(r / 10), o = r % 10;
      parts.push(o ? `${ONES[o]} و${TENS[t]}` : TENS[t]);
    }
  }
  return parts.join(' و');
}
export function numberToArabicWords(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n < 0) return 'سالب ' + numberToArabicWords(-n);
  if (!Number.isInteger(n)) {
    const [a, b] = String(n).split('.');
    return `${numberToArabicWords(parseInt(a, 10))} فاصلة ${b.split('').map((d) => ONES[Number(d)]).join(' ')}`;
  }
  if (n < 1000) return n === 0 ? 'صفر' : under1000(n);
  const th = Math.floor(n / 1000), r = n % 1000;
  const thWord = th === 1 ? 'ألف' : th === 2 ? 'ألفين' : th <= 10 ? `${ONES[th]} آلاف` : `${under1000(th)} ألف`;
  return r ? `${thWord} و${under1000(r)}` : thWord;
}

/* ---- grammar-safe Egyptian phrase conversions (phrase level only) ---- */
const EGYPT_PHRASES: [RegExp, string][] = [
  [/على سبيل المثال/g, 'يعني مثلًا'],
  [/بالإضافة إلى ذلك/g, 'وكمان'],
  [/بالإضافة إلى/g, 'وكمان'],
  [/ومع ذلك/g, 'ومع كده'],
  [/لذلك/g, 'عشان كده'],
  [/يجب أن/g, 'لازم'],
  [/تريد أن/g, 'عايز'],
  [/يمكنك أن/g, 'تقدر'],
  [/يمكنك/g, 'تقدر'],
  [/يمكننا أن/g, 'نقدر'],
  [/يمكننا/g, 'نقدر'],
  [/الآن/g, 'دلوقتي'],
  [/أيضًا/g, 'كمان'],
  [/جدًا/g, 'أوي'],
  [/ستتعلم/g, 'هتتعلم'], [/ستفهم/g, 'هتفهم'], [/ستقدر/g, 'هتقدر'],
  [/ستتعرّف/g, 'هتتعرف'], [/ستتعرف/g, 'هتتعرف'], [/ستجد/g, 'هتلاقي'],
  [/سيكون/g, 'هيكون'], [/ستكون/g, 'هتكون'], [/سنرى/g, 'هنشوف'],
  [/هذا\s+(ال[^\s،.؟!]+)/g, '$1 ده'],
  [/هذه\s+(ال[^\s،.؟!]+)/g, '$1 دي'],
  [/ذلك\s+(ال[^\s،.؟!]+)/g, '$1 ده'],
];

const LETTERS: Record<string, string> = {
  A: 'إيه', B: 'بي', C: 'سي', D: 'دي', E: 'إي', F: 'إف', G: 'جي', H: 'إتش', I: 'آي',
  J: 'جيه', K: 'كيه', L: 'إل', M: 'إم', N: 'إن', O: 'أو', P: 'بي', Q: 'كيو', R: 'آر',
  S: 'إس', T: 'تي', U: 'يو', V: 'في', W: 'دبليو', X: 'إكس', Y: 'واي', Z: 'زد',
};

export function spokenForm(text: string): string {
  let s = ` ${String(text || '')} `;
  s = s.replace(/\*\*/g, '').replace(/`/g, '').replace(/⭐/g, '').replace(/⚠️?/g, '');
  s = s.replace(/C\+\+/g, ' سي بلس بلس ').replace(/C#/g, ' سي شارب ');
  s = s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
  for (const [term, spoken] of NARR_TERMS) {
    s = s.replace(new RegExp(`(^|[^A-Za-z])${escRe(term)}(?=$|[^A-Za-z])`, 'gi'), `$1${spoken}`);
  }
  // Notation like q0 / x1: letter name + number word.
  s = s.replace(/\b([A-Za-z])(\d+)\b/g, (_m, ch: string, num: string) =>
    `${LETTERS[ch.toUpperCase()] || ch} ${numberToArabicWords(parseInt(num, 10))}`);
  // Remaining ALL-CAPS acronyms: spell the letters.
  s = s.replace(/\b[A-Z]{2,6}\b/g, (m) => m.split('').map((ch) => LETTERS[ch] || ch).join(' '));
  s = s.replace(/(^|[^A-Za-z])([A-Z])(?=$|[^A-Za-z])/g, (_m, p1: string, ch: string) => p1 + (LETTERS[ch] || ch));
  s = s.replace(/\*/g, ' نجمة ');
  for (const [re, rep] of EGYPT_PHRASES) s = s.replace(re, rep);
  s = s.replace(/الـ\s+/g, 'ال').replace(/ـ/g, '');
  s = s.replace(/Σ/g, ' سيجما ').replace(/ε/g, ' إبسيلون ').replace(/δ/g, ' دلتا ').replace(/λ/g, ' لامدا ')
    .replace(/∞/g, ' ما لا نهاية ').replace(/≤/g, ' أصغر من أو يساوي ').replace(/≥/g, ' أكبر من أو يساوي ')
    .replace(/≠/g, ' مش بيساوي ').replace(/→/g, ' بيودي ل ').replace(/←/g, ' بيودي ل ')
    .replace(/×/g, ' في ').replace(/%/g, ' في المية ').replace(/\//g, ' أو ').replace(/&/g, ' و ')
    .replace(/=/g, ' بيساوي ').replace(/</g, ' أصغر من ').replace(/>/g, ' أكبر من ')
    .replace(/\+/g, ' زائد ').replace(/#/g, ' ').replace(/@/g, ' ').replace(/_/g, ' ');
  // Numbers (after % so "50%" -> "خمسين في المية"); decimals keep spoken form.
  s = s.replace(/\d+\.\d+|\d+/g, (m) => numberToArabicWords(parseFloat(m)));
  // Parentheses/quotes: drop the marks without forcing comma pauses around terms.
  s = s.replace(/[()[\]{}«»"“”]/g, ' ').replace(/[:;؛]/g, '، ').replace(/[—–-]/g, '، ')
    .replace(/\.{3,}/g, '… ').replace(/\s+/g, ' ').replace(/\s+([.،؟!…])/g, '$1')
    .replace(/،\s*،/g, '،').replace(/^\s*،\s*/, '').trim();
  if (s && !/[.؟!…]$/.test(s)) s += '.';
  return s;
}

/* ---- enrichment matching (fallback only; extracted content carries the
   precomputed subject-guarded enrichment from the HTML version) ---- */
function enrichmentFor(sec: NarrSectionInput, used: Set<number>, opts: NarrBuildOptions): string | null {
  const body = sec.bodyAr;
  for (let i = 0; i < NARR_EXTRA.length; i++) {
    if (used.has(i)) continue;
    const { pattern, flags, subject, text } = NARR_EXTRA[i];
    if (subject && opts.subjectId && subject !== opts.subjectId) continue;
    if (i === 0 && opts.lectureIndex === 0) continue;
    const re = new RegExp(pattern, flags.replace(/g/g, ''));
    const score = (re.test(sec.title) ? 2 : 0) +
      ((body.match(new RegExp(re.source, 'gi')) || []).length >= 2 ? 2 : 0) +
      (re.test(body) ? 1 : 0);
    if (score >= 2) { used.add(i); return text; }
  }
  return null;
}

const OPENERS = ['يلا بينا نبدأ بـ', 'ركّز معايا في الجزء ده،', 'نيجي بقى لـ',
  'خد نفس وركّز، الجزء ده مهم،', 'نكمل مع بعض ونروح لـ', 'طيب، تعالوا نشوف'];

export function buildNarrationSections(
  sections: NarrSectionInput[], opts: NarrBuildOptions = {},
): NarrSection[] {
  const usedExtra = new Set<number>();
  return sections.map((sec, i) => {
    const title = String(sec.title || `الجزء ${i + 1}`).replace(/⭐/g, '').trim();
    const opener = i === 0
      ? (opts.kind === 'lab'
        ? `أهلًا بيك في اللاب العملي. هنمشي خطوة خطوة، وكل خطوة هقولك تعمل إيه وليه، وإيه الناتج اللي المفروض تشوفه. نبدأ بـ ${spokenForm(title)}`
        : `أهلًا بيك في المحاضرة. هنمشي مع بعض خطوة خطوة، وكل فكرة هشرحها لك على مهلي لحد ما توصل. نبدأ بـ ${spokenForm(title)}`)
      : `${OPENERS[i % OPENERS.length]} ${spokenForm(title)}`;
    const rawParas = sec.paras?.length
      ? sec.paras.map((p) => ({ kind: (p.kind || 'p') as SentenceKind, text: p.text }))
      : sec.bodyAr.split(/\n{2,}/).filter((p) => p.trim())
          .map((p) => ({ kind: classifyPoint(p), text: p }));
    const paragraphs: NarrParagraph[] = rawParas.map(({ kind, text }) => {
      const clean = text.replace(/^⚠️?\s*/, '');
      const sentences = splitSentences(clean).map((sent, j) => {
        let sp = spokenForm(sent);
        if (j === 0 && kind === 'trap' && !/فخ|خد بالك|احذر/.test(sent)) sp = `خد بالك، ده فخ امتحان. ${sp}`;
        else if (j === 0 && kind === 'example' && !/^مثال/.test(sent.trim())) sp = `مثال يقرّب الصورة. ${sp}`;
        else if (j === 0 && kind === 'note' && !/ملحوظة|خلاصة/.test(sent)) sp = `ملحوظة مهمة. ${sp}`;
        return { display: sent, spoken: sp, kind };
      });
      return { kind, sentences };
    }).filter((p) => p.sentences.length > 0);
    const extra = sec.enrichment !== undefined ? sec.enrichment : enrichmentFor(sec, usedExtra, opts);
    const enrichment = extra
      ? splitSentences(extra).map((sent, j) => ({
          display: sent,
          spoken: (j === 0 ? 'إضافة من عندي، مش من المحاضرة. ' : '') + spokenForm(sent),
          kind: 'extra' as SentenceKind,
        }))
      : null;
    return {
      title,
      titleSentence: { display: title, spoken: opener, kind: 'title' as SentenceKind },
      paragraphs,
      enrichment,
      points: sec.points ?? [],
      diagramAfter: Math.min(sec.diagramAfter ?? 1, paragraphs.length),
      table: sec.table ?? null,
    };
  });
}

/** Flat sentence list with section/sentence coordinates, in playback order. */
export interface FlatSentence extends NarrSentence { section: number; indexInSection: number; global: number }
export function flattenSections(sections: NarrSection[]): FlatSentence[] {
  const flat: FlatSentence[] = [];
  sections.forEach((sec, si) => {
    const all: NarrSentence[] = [sec.titleSentence,
      ...sec.paragraphs.flatMap((p) => p.sentences),
      ...(sec.enrichment ?? [])];
    all.forEach((sn, j) => flat.push({ ...sn, section: si, indexInSection: j, global: flat.length }));
  });
  return flat;
}
