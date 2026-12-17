// Remade subject PDFs: data/content.json -> print HTML -> WeasyPrint (proper Arabic RTL shaping).
// Requires WeasyPrint:  python3 -m venv .venv-pdf && .venv-pdf/bin/pip install weasyprint
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { subjects } = JSON.parse(readFileSync(new URL('../data/content.json', import.meta.url), 'utf8'));
mkdirSync(new URL('../public/pdfs/', import.meta.url), { recursive: true });
mkdirSync(new URL('../.pdf-build/', import.meta.url), { recursive: true });
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const md = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const paras = s => String(s ?? '').split(/\n{2,}/).filter(Boolean).map(p => `<p>${md(p)}</p>`).join('');
const KIND_LABEL = {trap:'⚠️ فخ امتحان', example:'مثال', note:'ملحوظة'};
const secParas = sec => (sec.paras?.length
  ? sec.paras.map(p => p.kind
      ? `<div class="callout"><strong>${KIND_LABEL[p.kind] ?? ''}:</strong><p>${md(p.text)}</p></div>`
      : `<p>${md(p.text)}</p>`).join('')
  : paras(sec.bodyAr));
const secTable = sec => sec.table
  ? `<table><thead><tr>${sec.table.head.map(h=>`<th>${md(h)}</th>`).join('')}</tr></thead><tbody>${
      sec.table.rows.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
const secExtra = sec => sec.enrichment
  ? `<div class="enrich"><strong>✦ إضافة تثري الشرح · ليست من ملف المحاضرة</strong><p>${md(sec.enrichment)}</p></div>` : '';
const labPanel = l => l.lab
  ? `<div class="points"><strong>🧪 دليل اللاب العملي</strong>
     <p><strong>الهدف:</strong> ${esc(l.lab.goal)}</p>
     <p><strong>الأدوات:</strong> ${esc(l.lab.tools)}</p>
     <p><strong>الناتج المتوقع:</strong> ${esc(l.lab.output)}</p></div>` : '';
const labCode = (l,i) => l.lab && i === l.lab.codeAt
  ? `<pre class="code">${esc(l.lab.code)}</pre>` : '';
const ICONS = {cs301:'🖥️',cs302:'🤖',cs303:'📱',cs304:'🧩',cs412:'🔤',it312:'⚙️'};
function subjectHtml(s){
  const toc = s.lectures.map((l,i)=>`<li>${l.kind==='lab'?'🧪':'🎓'} ${esc(l.titleAr)}</li>`).join('');
  const body = s.lectures.map(l=>`
    <section class="lesson">
      <p class="badge">${l.kind==='lab'?'🧪 لاب عملي':'🎓 محاضرة'}</p>
      <h2>${esc(l.titleAr)}</h2><p class="en">${esc(l.titleEn)}</p>
      ${labPanel(l)}
      ${l.sections.map((sec,i)=>`<h3>${esc(sec.title)}</h3>${secParas(sec)}${labCode(l,i)}${secTable(sec)}${secExtra(sec)}
        ${sec.summaryAr?.length?`<div class="points"><strong>النقاط الأساسية</strong><ul>${sec.summaryAr.map(p=>`<li>${md(p)}</li>`).join('')}</ul></div>`:''}`).join('')}
      ${l.important?.length?`<h3>⭐ الأسئلة المهمة</h3>${l.important.map(q=>`<div class="qa"><p class="en"><strong>${esc(q.q)}</strong></p><p>${esc(q.a)}</p></div>`).join('')}`:''}
    </section>`).join('');
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
  @page{size:A4;margin:20mm 18mm;@bottom-center{content:counter(page);font-family:"Noto Sans Arabic",sans-serif;color:#666}}
  body{font-family:"Noto Sans Arabic","Noto Naskh Arabic",sans-serif;font-size:14.5px;line-height:1.95;color:#111}
  .cover{text-align:center;padding-top:55mm;page-break-after:always}
  .cover .icon{font-size:72px}.cover h1{font-size:40px;margin:8px 0}.cover .code{direction:ltr;font-size:20px;color:${s.color};font-weight:700}
  .band{height:8px;border-radius:99px;background:${s.color};margin:24px 60px}
  h2{font-size:24px;border-bottom:3px solid ${s.color};padding-bottom:6px;page-break-after:avoid}
  h3{font-size:18px;color:${s.color};page-break-after:avoid;margin-top:26px}
  .lesson{page-break-before:always}.badge{display:inline-block;background:#f2f2f7;border-radius:99px;padding:2px 14px;font-size:12.5px;font-weight:700}
  .en{direction:ltr;text-align:left;color:#444}code{direction:ltr;unicode-bidi:embed;background:#f2f2f7;padding:1px 6px;border-radius:5px;font-size:12.5px}
  .points,.qa{background:#f7f7fa;border-radius:12px;padding:10px 18px;margin:12px 0}li{margin:4px 0}
  .callout{background:#fff7e6;border-inline-start:4px solid #f59e0b;border-radius:10px;padding:8px 16px;margin:12px 0}
  .enrich{background:#f3efff;border-inline-start:4px solid #7c3aed;border-radius:10px;padding:8px 16px;margin:12px 0}
  table{border-collapse:collapse;width:100%;margin:14px 0}th,td{border:1px solid #d1d1d6;padding:7px 10px;text-align:start}
  pre.code{direction:ltr;text-align:left;background:#f2f2f7;border-radius:12px;padding:14px 16px;font-size:12.5px;line-height:1.7;white-space:pre-wrap}
  .toc li{margin:8px 0;font-size:15.5px}</style></head><body>
  <div class="cover"><div class="icon">${ICONS[s.id]??'📚'}</div><div class="code">${esc(s.code)}</div>
  <h1>${esc(s.titleAr)}</h1><p class="en" style="text-align:center">${esc(s.titleEn)}</p><div class="band"></div>
  <p>شرح مفصّل معاد عمله بواجهة قراءة مريحة · ${s.lectures.length} محاضرة ولاب</p></div>
  <h2>المحتويات</h2><ol class="toc">${toc}</ol>${body}</body></html>`;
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
