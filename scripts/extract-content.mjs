// Extractor v2: mnhj-ljm.html -> data/content.json with EXPANDED Arabic explanation.
// Parses only: JSON.parse on inlined data blocks + a small JS-literal parser for
// META / EXPAND / LAB_GUIDE / NARR_EXTRA(+SUBJECT) / NARR_TERMS. Never evals site code.
// Expansion assembly ports the HTML runtime logic (expandSummaryParas, expandConcept,
// labExpandParas, expandRecap, narrExtraFor) so Next carries the same ~100k-word text,
// same 53 lectures / 380 sections / same order (recorded-audio keys stay stable).
// Usage: node extract-content.mjs [input.html] [output.json] [narration-data.ts]
import { readFileSync, writeFileSync } from 'node:fs';

const IN = process.argv[2] ?? new URL('../../your_files/mnhj-ljm/mnhj-ljm.html', import.meta.url).pathname;
const OUT = process.argv[3] ?? new URL('../data/content.json', import.meta.url).pathname;
const NARR_OUT = process.argv[4] ?? new URL('../lib/narration-data.ts', import.meta.url).pathname;
const html = readFileSync(IN, 'utf8');

/* ---------- tiny JS-literal parser (objects/arrays/strings/numbers/regex/bool/null) ---------- */
function parseLiteral(src, start) {
  let i = start;
  const ws = () => { while (i < src.length && /[\s,]/.test(src[i]) && src[i] !== ',') i++; };
  function value() {
    ws();
    const c = src[i];
    if (c === '{') return object();
    if (c === '[') return array();
    if (c === '"' || c === "'") return string();
    if (c === '/') return regex();
    if (/[-\d.]/.test(c)) return number();
    const m = /^(true|false|null|undefined)\b/.exec(src.slice(i));
    if (m) { i += m[1].length; return m[1] === 'true' ? true : m[1] === 'false' ? false : null; }
    throw new Error('literal parse at ' + i + ': ' + src.slice(i, i + 60));
  }
  function string() {
    const q = src[i++]; let out = '';
    while (i < src.length) {
      const c = src[i++];
      if (c === q) break;
      if (c === '\\') {
        const e = src[i++];
        if (e === 'n') out += '\n'; else if (e === 't') out += '\t'; else if (e === 'r') out += '\r';
        else if (e === 'u') { out += String.fromCharCode(parseInt(src.slice(i, i + 4), 16)); i += 4; }
        else out += e;
      } else out += c;
    }
    return out;
  }
  function regex() {
    i++; let pat = '', inClass = false;
    while (i < src.length) {
      const c = src[i++];
      if (c === '\\') { pat += c + src[i++]; continue; }
      if (c === '[') inClass = true; else if (c === ']') inClass = false;
      else if (c === '/' && !inClass) break;
      pat += c;
    }
    let flags = '';
    while (/[a-z]/.test(src[i] || '')) flags += src[i++];
    return { __re: pat, flags };
  }
  function number() {
    const m = /^-?\d+(?:\.\d+)?/.exec(src.slice(i));
    i += m[0].length; return parseFloat(m[0]);
  }
  function array() {
    i++; const out = [];
    for (;;) {
      ws(); if (src[i] === ']') { i++; return out; }
      if (src[i] === ',') { i++; continue; }
      out.push(value());
      ws(); if (src[i] === ',') i++;
    }
  }
  function object() {
    i++; const out = {};
    for (;;) {
      ws(); if (src[i] === '}') { i++; return out; }
      if (src[i] === ',') { i++; continue; }
      let key;
      if (src[i] === '"' || src[i] === "'") key = string();
      else { const m = /^[A-Za-z_$][\w$]*/.exec(src.slice(i)); key = m[0]; i += m[0].length; }
      ws(); if (src[i] !== ':') throw new Error('expected : at ' + i);
      i++; out[key] = value();
      ws(); if (src[i] === ',') i++;
    }
  }
  const v = value();
  return { value: v, end: i };
}
function literalAfter(marker, from = 0) {
  const at = html.indexOf(marker, from);
  if (at < 0) throw new Error(marker + ' not found');
  return parseLiteral(html, at + marker.length);
}
const toRe = (r) => new RegExp(r.__re, r.flags.replace(/g/g, ''));

/* ---------- source data ---------- */
const dataById = {};
for (const m of html.matchAll(/<script type="application\/json" id="data-([^"]+)">([\s\S]*?)<\/script>/g)) {
  dataById[m[1]] = JSON.parse(m[2]);
}
const meta = literalAfter('var META = ').value;

// EXPAND: var EXPAND=[]; EXPAND.push({...},{...}); x6
const expandMods = [];
{
  let pos = html.indexOf('var EXPAND=');
  for (;;) {
    const p = html.indexOf('EXPAND.push(', pos);
    if (p < 0 || p > html.indexOf('var LAB_GUIDE=')) break;
    // push( arg, arg, ... ) — parse values until closing paren at depth handled by literal parser per arg
    let i = p + 'EXPAND.push('.length;
    for (;;) {
      while (/[\s,]/.test(html[i])) i++;
      if (html[i] === ')') { i++; break; }
      const r = parseLiteral(html, i);
      expandMods.push(r.value); i = r.end;
    }
    pos = i;
  }
}
for (const mod of expandMods) mod.re = toRe(mod.re);
const labGuide = literalAfter('var LAB_GUIDE=').value;
const narrExtraRaw = literalAfter('var NARR_EXTRA=').value; // [[regex, text], ...]
const narrExtraSubject = literalAfter('var NARR_EXTRA_SUBJECT=').value;
const narrTerms = literalAfter('var NARR_TERMS=').value;

/* ---------- ported HTML runtime logic ---------- */
function classifyPoint(p) {
  const s = String(p || '').trim();
  if (/^⚠️?\s*/.test(s)) return 'trap';
  if (/^(فخ امتحان|تنبيه مهم|احذر|خد بالك)[\s:：]/i.test(s)) return 'trap';
  if (/(^|\s)فخ امتحان\s*[:：]/.test(s)) return 'trap';
  if (/^(ملحوظة|note)\b[\s:：]/i.test(s)) return 'note';
  if (/^(مثال|example)\b[\s:：]/i.test(s)) return 'example';
  return '';
}
function expandTokens(text) {
  const set = {};
  String(text || '').replace(/\*\*/g, '').split(/[^\p{L}\p{N}]+/u).forEach((w) => {
    if (w.length > 2) set[w.toLowerCase()] = 1;
  });
  return set;
}
function expandOverlap(point, deepText) {
  const a = expandTokens(point), b = expandTokens(deepText);
  let hit = 0, total = 0;
  for (const w in a) { total++; if (b[w]) hit++; }
  return total ? hit / total : 0;
}
function expandSummaryParas(fc, sec, i) {
  const block = fc.summary?.ar?.[i];
  if (!block || !block.points.length) return [];
  const deepText = sec.x.join(' ');
  const kept = block.points.filter((p) => {
    const clean = p.replace(/^⚠️?\s*/, '');
    const hasNewNumber = /\d/.test(clean) && !/^\d+$/.test(clean) &&
      (clean.match(/\d[\d,\.]*/g) || []).some((n) => deepText.indexOf(n) < 0);
    return hasNewNumber || expandOverlap(clean, deepText) < 0.52;
  });
  if (!kept.length) return [];
  const paras = [], leads = [
    'خلينا نفصّل نقاط المحاضرة نفسها واحدة واحدة عشان ما يفوتكش أي تفصيلة. ',
    'وكمان من تفاصيل المحاضرة المهمة: ',
    'ونكمل بباقي التفاصيل اللي المحاضرة أكدت عليها. ',
    'وفيه تفاصيل دقيقة لازم تثبت في دماغك: ',
  ];
  for (let j = 0; j < kept.length; j += 2) {
    const chunk = kept.slice(j, j + 2).map((p) => {
      let clean = p.replace(/^⚠️?\s*/, '').trim();
      if (clean && !/[.؟!…:]$/.test(clean)) clean += '.';
      return clean;
    }).join(' ');
    const kind = kept.slice(j, j + 2).some((p) => classifyPoint(p) === 'trap') ? 'trap' : '';
    paras.push({ kind, text: (j === 0 ? leads[i % leads.length] : '') + chunk });
  }
  return paras;
}
function expandConcept(s, sec, fc, i, used) {
  const title = sec.t || '';
  const body = sec.x.join(' ') + ' ' + (fc.summary?.ar?.[i] ? fc.summary.ar[i].points.join(' ') : '');
  let best = null, bestScore = 0, bestIdx = -1;
  expandMods.forEach((mod, mi) => {
    if (mod.s !== s.id || used[mi]) return;
    let score = 0;
    if (mod.re.test(title)) score += 3;
    if (mod.re.test(body)) score += 1;
    if (score > bestScore) { bestScore = score; best = mod; bestIdx = mi; }
  });
  if (best && bestScore >= 3) { used[bestIdx] = 1; return best; }
  return null;
}
function expandRecap(sec, fc, i, mod) {
  if (mod && mod.recap) return mod.recap;
  const terms = [], seen = {};
  const src = ((fc.summary?.ar?.[i] ? fc.summary.ar[i].points.join(' ') : '') + ' ' + sec.x.join(' '));
  const re = /\*\*([^*]{2,34})\*\*/g; let m;
  while ((m = re.exec(src)) && terms.length < 3) {
    const term = m[1].replace(/\s+/g, ' ').trim();
    if (term && !seen[term.toLowerCase()]) { seen[term.toLowerCase()] = 1; terms.push(term); }
  }
  const title = String(sec.t || 'القسم ده').replace(/⭐/g, '').trim();
  if (terms.length >= 2)
    return 'خلاصة القسم: في «' + title + '» ركّز على ' + terms.join(' و') +
      '. اعرف تعريف كل مصطلح، وبيشتغل إزاي خطوة بخطوة، وإمتى بيتلخبط مع غيره في الامتحان، وكده تبقى مسكت القسم كله.';
  return 'خلاصة القسم: «' + title + '» فكرته الأساسية إنك تفهم التعريف، وبعدين الآلية، وبعدين تطبقها على مثال. لو قدرت تشرحها بصوتك من غير ما تبص، يبقى القسم ثبت.';
}
const isLabId = (id, code) => /^lab\d/i.test(id || '') || /\blab\b/i.test(code || '');
function labExpandParas(guide, fc, i) {
  if (!guide) return [];
  const paras = [], last = (fc.deepAr || []).length - 1;
  if (i === 0) paras.push({ kind: '', text: 'هدف اللاب العملي: ' + guide.goal + ' والأدوات اللي هتستخدمها: ' + guide.tools + ' امشِ بالترتيب، وجرّب كل خطوة بنفسك قبل ما تنقل للي بعدها، لأن اللاب بيتعلم بالإيد لا بالعين.' });
  if (i === guide.codeAt) paras.push({ kind: 'example', text: guide.codeExplain });
  if (i === last) {
    paras.push({ kind: '', text: 'الناتج اللي المفروض توصله في نهاية اللاب: ' + guide.output + ' لو ناتجك مختلف، قارن خطوة خطوة من أول اختلاف، لأن أول اختلاف هو مكان الغلطة غالبًا، وكل اللي بعده نتائج تابعة.' });
    paras.push({ kind: 'trap', text: guide.errors });
  }
  return paras;
}
function narrExtraFor(sec, used, subjectId, lecIdx) {
  const title = sec.t || '', body = sec.x.join(' ');
  for (let i = 0; i < narrExtraRaw.length; i++) {
    if (used[i]) continue;
    if (narrExtraSubject[i] && narrExtraSubject[i] !== subjectId) continue;
    if (i === 0 && lecIdx === 0) continue;
    const re = toRe(narrExtraRaw[i][0]);
    const score = (re.test(title) ? 2 : 0) +
      ((body.match(new RegExp(re.source, 'gi')) || []).length >= 2 ? 2 : 0) +
      (re.test(body) ? 1 : 0);
    if (score >= 2) { used[i] = 1; return narrExtraRaw[i][1]; }
  }
  return null;
}

/* ---------- assemble subjects ---------- */
let totalWords = 0, totalExtra = 0, totalTables = 0;
const subjects = meta.map((s) => {
  const chapters = dataById[s.id]?.chapters ?? [];
  const byId = Object.fromEntries(chapters.map((c) => [c.id, c]));
  return {
    id: s.id, code: s.code, titleAr: s.nameAr, titleEn: s.nameEn,
    subtitleAr: s.subtitleAr, subtitleEn: s.subtitleEn,
    color: s.color, dark: s.dark, midterm: s.midterm,
    lectures: s.chapters.map((mc, index) => {
      const c = byId[mc.id] ?? {};
      const deepAr = c.deepAr ?? [], deepEn = c.deepEn ?? [];
      const sumAr = c.summary?.ar ?? [], sumEn = c.summary?.en ?? [];
      const kind = isLabId(mc.id, mc.code) ? 'lab' : 'lecture';
      const guide = kind === 'lab' ? (labGuide[mc.id] ?? null) : null;
      const usedConcepts = {}, usedExtra = {};
      const sections = deepAr.map((sec, i) => {
        const baseParas = (sec.x ?? []).map((p) => ({
          kind: classifyPoint(p), text: String(p).replace(/^⚠️?\s*/, ''),
        }));
        const expansionParas = expandSummaryParas(c, sec, i);
        const mod = expandConcept(s, sec, c, i, usedConcepts);
        if (mod) {
          for (const p of mod.paras) expansionParas.push({ kind: '', text: p });
          if (mod.trap) expansionParas.push({ kind: 'trap', text: mod.trap });
        }
        if (guide) expansionParas.push(...labExpandParas(guide, c, i));
        expansionParas.push({ kind: 'note', text: expandRecap(sec, c, i, mod) });
        const paras = [...baseParas, ...expansionParas];
        const enrichment = narrExtraFor(sec, usedExtra, s.id, index);
        if (enrichment) totalExtra++;
        if (mod?.table) totalTables++;
        const bodyAr = paras.map((p) => p.text).join('\n\n');
        totalWords += bodyAr.split(/\s+/).filter(Boolean).length +
          String(sec.t || '').replace(/⭐/g, '').split(/\s+/).filter(Boolean).length +
          (enrichment ? enrichment.split(/\s+/).filter(Boolean).length : 0);
        return {
          title: sec.t,
          titleEn: deepEn[i]?.t ?? sumEn[i]?.h ?? null,
          bodyAr,
          paras,
          diagramAfter: baseParas.length,
          table: mod?.table ?? null,
          enrichment,
          bodyEn: deepEn[i] ? (deepEn[i].x ?? []).join('\n\n') : null,
          summaryAr: sumAr[i]?.points ?? [],
          summaryEn: sumEn[i]?.points ?? [],
        };
      });
      return {
        index, id: mc.id, code: mc.code, titleAr: mc.titleAr, titleEn: mc.titleEn, kind,
        lab: guide,
        sections,
        important: c.important ?? [],
        quiz: c.quiz ?? [],
        gloss: c.gloss ?? [],
        files: mc.files ?? [],
        summaryPdf: mc.summaryPdf ?? null,
      };
    }),
  };
});

writeFileSync(OUT, JSON.stringify({ subjects }, null, 1));

/* ---------- regenerate narration-data.ts from the same export ---------- */
const extra = narrExtraRaw.map(([re, text], i) => ({
  pattern: re.__re, flags: re.flags, subject: narrExtraSubject[i] ?? null, text,
}));
writeFileSync(NARR_OUT,
`// Narration data extracted from the HTML version (mnhj-ljm.html) by
// scripts/extract-content.mjs — do not edit by hand; re-run \`npm run extract\`.
// Term pronunciation dictionary + subject-guarded enrichment additions
// (76 sections corpus-wide in the expanded export; false triggers fixed).
export const NARR_TERMS: [string, string][] = ${JSON.stringify(narrTerms)};

export const NARR_EXTRA: { pattern: string; flags: string; subject: string | null; text: string }[] =
${JSON.stringify(extra, null, 1)};
`);

for (const s of subjects) {
  const L = s.lectures;
  console.log(s.code, 'lectures', L.filter((l) => l.kind === 'lecture').length,
    'labs', L.filter((l) => l.kind === 'lab').length,
    'sections', L.reduce((n, l) => n + l.sections.length, 0),
    'words', L.reduce((n, l) => n + l.sections.reduce((m, sec) => m + sec.bodyAr.split(/\s+/).filter(Boolean).length, 0), 0),
    'important', L.reduce((n, l) => n + l.important.length, 0),
    'quiz', L.reduce((n, l) => n + l.quiz.length, 0));
}
console.log('expand modules', expandMods.length, 'tables placed', totalTables,
  'enrichment sections', totalExtra, 'displayed words (incl titles+enrichment)', totalWords);
console.log('wrote', OUT, 'and', NARR_OUT);
