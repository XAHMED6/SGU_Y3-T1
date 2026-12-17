// Remade subject PDFs matching the reference book (frames 024–036):
// dark-brown cover page with the flat colored book, «الفهرس» with dotted
// leaders + real page numbers, dark chapter dividers, cream pages,
// subject-color headings, pale-yellow definition/points boxes, red markers.
// data/content.json -> print HTML -> WeasyPrint (proper Arabic RTL shaping).
// Requires WeasyPrint:  python3 -m venv .venv-pdf && .venv-pdf/bin/pip install weasyprint
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { subjects } = JSON.parse(readFileSync(new URL('../data/content.json', import.meta.url), 'utf8'));
mkdirSync(new URL('../public/pdfs/', import.meta.url), { recursive: true });
mkdirSync(new URL('../.pdf-build/', import.meta.url), { recursive: true });

/* Reference cover colors (frame-010, photo-corrected), row order. */
const COLORS = { cs301:'#ef6355', cs302:'#22b8a6', cs303:'#2f86eb',
                 cs304:'#eda20f', cs412:'#9d5bb5', it312:'#37b24d' };
const darken = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
const MOTIFS = {
  cs301: '<circle cx="60" cy="60" r="42" opacity=".55"/><circle cx="60" cy="60" r="28" opacity=".75"/><circle cx="60" cy="60" r="14"/><circle cx="60" cy="60" r="3.5" fill="#fff" stroke="none"/>',
  cs302: '<path d="M60 26 L102 48 L60 70 L18 48 Z"/><path d="M18 64 L60 86 L102 64" opacity=".75"/><path d="M18 80 L60 102 L102 80" opacity=".5"/><circle cx="60" cy="48" r="3.5" fill="#fff" stroke="none"/>',
  cs303: '<path d="M12 78 C34 78 36 38 56 38 C76 38 78 82 96 72"/><circle cx="100" cy="68" r="4"/>',
  cs304: '<path d="M22 22 V98 H104" opacity=".7"/><path d="M30 34 C52 84 74 88 100 92"/><path d="M30 92 C54 88 76 70 100 30"/>',
  cs412: '<path d="M16 92 C44 84 72 58 102 30"/><circle cx="104" cy="28" r="4"/>',
  it312: '<rect x="36" y="36" width="48" height="48" rx="4"/><rect x="50" y="50" width="20" height="20" rx="2" opacity=".75"/>',
};
const motif = id => `<svg viewBox="0 0 120 120" width="150" height="150" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">${MOTIFS[id] ?? ''}</svg>`;

const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const md = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const paras = s => String(s ?? '').split(/\n{2,}/).filter(Boolean).map(p => `<p>${md(p)}</p>`).join('');
const KIND_LABEL = { trap:'فخ امتحان', example:'مثال', note:'ملحوظة' };
const secParas = sec => (sec.paras?.length
  ? sec.paras.map(p => p.kind
      ? `<div class="callout"><strong>${KIND_LABEL[p.kind] ?? ''}:</strong><p>${md(p.text)}</p></div>`
      : `<p>${md(p.text)}</p>`).join('')
  : paras(sec.bodyAr));
const secTable = sec => sec.table
  ? `<table><thead><tr>${sec.table.head.map(h=>`<th>${md(h)}</th>`).join('')}</tr></thead><tbody>${
      sec.table.rows.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
const secExtra = sec => sec.enrichment
  ? `<div class="enrich"><strong>إضافة تثري الشرح · ليست من ملف المحاضرة</strong><p>${md(sec.enrichment)}</p></div>` : '';
const labPanel = l => l.lab
  ? `<div class="points"><strong>دليل اللاب العملي</strong>
     <p><strong>الهدف:</strong> ${esc(l.lab.goal)}</p>
     <p><strong>الأدوات:</strong> ${esc(l.lab.tools)}</p>
     <p><strong>الناتج المتوقع:</strong> ${esc(l.lab.output)}</p></div>` : '';
const labCode = (l,i) => l.lab && i === l.lab.codeAt
  ? `<pre class="code">${esc(l.lab.code)}</pre>` : '';

function subjectHtml(s){
  const color = COLORS[s.id] ?? s.color;
  const ink = darken(color, .72);
  const posInKind = l => s.lectures.filter(x => x.kind === l.kind).indexOf(l) + 1;
  const toc = s.lectures.map(l =>
    `<li><a href="#lesson-${l.index}"><span class="toc-num">${posInKind(l)}</span> ${esc(l.titleAr)}</a></li>`).join('');
  const body = s.lectures.map(l => `
    <section class="divider" id="lesson-${l.index}">
      <span class="chapter-num">${posInKind(l)}</span>
      <h2>${esc(l.titleAr)}</h2>
      <p>${l.kind === 'lab' ? 'لاب عملي — خطوات وكود ونتيجة' : 'محاضرة — شرح نظري'} · ${l.sections.length} أقسام</p>
    </section>
    <section class="lesson">
      ${labPanel(l)}
      ${l.sections.map((sec,i)=>`<h3>${i+1}. ${esc(sec.title)}</h3>${secParas(sec)}${labCode(l,i)}${secTable(sec)}${secExtra(sec)}
        ${sec.summaryAr?.length?`<div class="points"><strong>النقاط الأساسية</strong><ol>${sec.summaryAr.map(p=>`<li>${md(p)}</li>`).join('')}</ol></div>`:''}`).join('')}
      ${l.important?.length?`<h3>الأسئلة المهمة</h3>${l.important.map(q=>`<div class="qa"><p><strong>${esc(q.q)}</strong></p><p>${esc(q.a)}</p></div>`).join('')}`:''}
    </section>`).join('');
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
  @page{size:A4;margin:20mm 18mm;background:#f7f3ea;
    @bottom-center{content:counter(page);font-family:"Noto Sans Arabic",sans-serif;font-weight:700;color:#7a6f60}
    @top-right{content:"${esc(s.titleAr)}";font-family:"Noto Sans Arabic",sans-serif;font-size:11px;color:#7a6f60}
    @top-left{content:"الكتاب الكامل";font-family:"Noto Sans Arabic",sans-serif;font-size:11px;color:#7a6f60}}
  @page cover{margin:0;background:#2b2118;@bottom-center{content:none}@top-right{content:none}@top-left{content:none}}
  @page divider{margin:0;background:#2b2118;@bottom-center{content:none}@top-right{content:none}@top-left{content:none}}
  body{font-family:"Noto Sans Arabic",sans-serif;font-weight:500;font-size:14.5px;line-height:1.95;color:#2b2118;margin:0}
  h1,h2,h3{font-family:"Noto Kufi Arabic","Noto Sans Arabic",sans-serif;font-weight:700}
  .cover{page:cover;height:297mm;text-align:center;padding-top:34mm;
    background:radial-gradient(ellipse 80% 45% at 50% 0%,#8a6d45,#2b2118 72%)}
  .cover .kicker{color:#f2b63c;font-weight:700;font-size:17px;margin:0 0 16mm}
  .book{box-sizing:border-box;width:92mm;height:135mm;margin-right:59mm;margin-left:59mm;background:${color};color:#fff;text-align:right;
    padding:9mm 8mm 7mm;box-shadow:0 10mm 18mm rgba(0,0,0,.55);position:relative}
  .book h1{font-size:30px;line-height:1.5;margin:0}
  .book .motif{text-align:center;margin-top:16mm}
  .book .foot{position:absolute;bottom:7mm;right:8mm;font-size:12.5px;font-weight:700;color:rgba(255,255,255,.9)}
  .toc-page{page-break-after:always}
  .toc-page h2{font-size:30px;margin:6mm 0 8mm}
  .toc{list-style:none;padding:0;margin:0}
  .toc li{margin:0 0 5.5mm;font-size:15.5px}
  .toc a{text-decoration:none;color:#2b2118;font-weight:700}
  .toc a::after{content:leader('.') " " target-counter(attr(href),page);color:#7a6f60;font-weight:700}
  .toc-num{color:#e0524d;font-weight:700;margin-left:3mm}
  .howto{background:#fff3c4;border-radius:3mm;padding:6mm 7mm;margin-top:10mm}
  .howto h3{margin:0 0 3mm;font-size:17px;color:${ink}}
  .howto p{margin:0}
  .divider{page:divider;height:297mm;padding:52mm 20mm 0;
    background:radial-gradient(ellipse 80% 45% at 50% 0%,#8a6d45,#2b2118 72%);color:#fff}
  .chapter-num{font-size:64px;font-weight:700;color:${color};line-height:1;font-family:"Noto Kufi Arabic",sans-serif}
  .divider h2{font-size:36px;line-height:1.55;margin:8mm 0 4mm}
  .divider p{color:#e9e4d8;font-weight:700;font-size:15px;margin:0}
  .lesson{page-break-before:always}
  h3{font-size:18.5px;color:${ink};page-break-after:avoid;margin:26px 0 8px}
  p{margin:0 0 12px}
  code{direction:ltr;unicode-bidi:embed;background:#f3ecdc;padding:1px 6px;border-radius:4px;font-size:12.5px}
  .points{background:#fff3c4;border-radius:3mm;padding:5mm 7mm;margin:14px 0;page-break-inside:avoid}
  .points ol{margin:8px 0 0;padding-right:22px}
  .points li{margin:4px 0}
  .points li::marker{color:#e0524d;font-weight:700}
  .callout{background:#fff3c4;border-radius:3mm;padding:4mm 6mm;margin:12px 0}
  .callout p{margin:4px 0 0}
  .enrich{background:#f3ecdc;border-radius:3mm;padding:4mm 6mm;margin:12px 0}
  .enrich p{margin:4px 0 0}
  .qa{border-bottom:1px solid #e7ddca;padding:10px 0}
  .qa p{margin:0 0 6px}
  table{border-collapse:collapse;width:100%;margin:14px 0;font-size:13.5px}
  th,td{border:1px solid #e7ddca;padding:7px 10px;text-align:right;vertical-align:top}
  th{background:#f3ecdc}
  pre.code{direction:ltr;text-align:left;background:#f3ecdc;border-radius:3mm;padding:14px 16px;
    font-size:12.5px;line-height:1.7;white-space:pre-wrap}
  </style></head><body>
  <div class="cover">
    <p class="kicker">شرح منهج الجامعة في 7 أيام</p>
    <div class="book">
      <h1>${esc(s.titleAr)}</h1>
      <div class="motif">${motif(s.id)}</div>
      <span class="foot">الكتاب الكامل</span>
    </div>
  </div>
  <div class="toc-page">
    <h2>الفهرس</h2>
    <ol class="toc">${toc}</ol>
    <div class="howto">
      <h3>إزاي تذاكر من الكتاب ده</h3>
      <p>الكتاب ده هو شرح المحاضرات كلها بالعربي، مرتب بنفس ترتيب الدكتور. اقرأ القسم،
      وبعدين بص على «النقاط الأساسية» في آخره عشان تثبّت الفكرة، ولو وقفت في نقطة ارجع
      لشرحها في الموقع واسمعها بصوت الشرح أو شوف فيديو الدرس.</p>
    </div>
  </div>
  ${body}</body></html>`;
}
const candidates = [new URL('../.venv-pdf/bin/weasyprint', import.meta.url).pathname, 'weasyprint'];
const bin = candidates.find(c => c === 'weasyprint' || existsSync(c));
for (const s of subjects) {
  const htmlPath = new URL(`../.pdf-build/${s.id}.html`, import.meta.url).pathname;
  const pdfPath = new URL(`../public/pdfs/${s.id}.pdf`, import.meta.url).pathname;
  writeFileSync(htmlPath, subjectHtml(s));
  execFileSync(bin, [htmlPath, pdfPath], { stdio: 'inherit' });
  console.log('wrote', pdfPath);
}
