import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject, PDF_PAGES } from '@/lib/content';
import PrintButton from '@/components/PrintButton';
import Motif from '@/components/Motif';
import { arNum } from '@/lib/arnum';
import pdfPages from '@/data/pdf-pages.json';

export function generateStaticParams() { return subjects.map(s => ({ id: s.id })); }

/* **bold** → <strong>, everything else plain text */
function rich(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>,
  );
}

const KIND_LABEL: Record<string, string> = {
  trap: 'فخ امتحان', example: 'مثال', note: 'ملحوظة',
};

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const vars = { ['--subj' as any]: s.color } as React.CSSProperties;
  const startPages = (pdfPages as Record<string, number[]>)[s.id] ?? [];
  const posInKind = (l: (typeof s.lectures)[number]) =>
    s.lectures.filter(x => x.kind === l.kind).indexOf(l) + 1;

  return (
    <main className="reading" style={vars}>
      {/* Colored cover on dark brown (frame-024) */}
      <header className="read-cover-wrap">
        <p className="read-cover-kicker">شرح منهج الجامعة في 7 أيام</p>
        <div className="read-book">
          <h1>{s.titleAr}</h1>
          <span className="book-motif" aria-hidden><Motif id={s.id} /></span>
          <span className="book-foot">الكتاب الكامل · {arNum(PDF_PAGES[s.id] ?? 0)} صفحة</span>
        </div>
        <p className="no-print" style={{ marginTop: 34, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn gold" href={`/pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">افتح PDF المادة</Link>
          <PrintButton />
          <Link className="btn tinted" href={`/subjects/${s.id}`}>ارجع لصفحة المادة</Link>
        </p>
      </header>

      <div className="page">
      {/* الفهرس — dotted leaders + PDF page numbers (frame-027) */}
      <nav className="toc" aria-label="الفهرس">
        <h2>الفهرس</h2>
        {s.lectures.map((l, i) => (
          <a key={l.index} className="toc-row" href={`#lesson-${l.index}`}>
            <span className="toc-num">{arNum(posInKind(l))}</span>
            <span className="toc-name">{l.titleAr}</span>
            <span className="toc-dots" aria-hidden />
            <span className="toc-page">
              {startPages[i] ? arNum(startPages[i]) : `${arNum(l.sections.length)} أقسام`}
            </span>
          </a>
        ))}
        <p className="footnote no-print" style={{ marginTop: 18, lineHeight: 1.9 }}>
          دي نسخة القراءة الكاملة للمادة في صفحة واحدة، وأرقام الصفحات دي من الكتاب الكامل PDF.
          لو عايز الصوت والفيديو والاختبار لكل درس، ادخل الدرس من صفحة المادة.
        </p>
      </nav>

      {s.lectures.map(l => {
        const lab = l.kind === 'lab';
        return (
          <article key={l.index} id={`lesson-${l.index}`} className="explanation"
            style={{ scrollMarginTop: 26 }}>
            <header className="chapter-divider">
              <span className="chapter-num" aria-hidden>{arNum(posInKind(l))}</span>
              <h2>{l.titleAr}</h2>
              <p>{lab ? 'لاب عملي — خطوات وكود ونتيجة' : 'محاضرة — شرح نظري'} · {arNum(l.sections.length)} أقسام</p>
            </header>

            {l.lab && (
              <div className="points-box">
                <strong>دليل اللاب العملي</strong>
                <p style={{ margin: '8px 0 0' }}><strong>الهدف:</strong> {l.lab.goal}</p>
                <p style={{ margin: '4px 0 0' }}><strong>الأدوات:</strong> {l.lab.tools}</p>
                <p style={{ margin: '4px 0 0' }}><strong>الناتج المتوقع:</strong> {l.lab.output}</p>
              </div>
            )}

            {l.sections.map((sec, i) => (
              <section key={i}>
                <h3>{arNum(i + 1)}. {sec.title}</h3>
                {(sec.paras?.length
                  ? sec.paras.map((par, j) => par.kind
                      ? <div key={j} className="callout"><strong>{KIND_LABEL[par.kind]}: </strong>{rich(par.text)}</div>
                      : <p key={j}>{rich(par.text)}</p>)
                  : sec.bodyAr.split(/\n{2,}/).map((par, j) => <p key={j}>{rich(par)}</p>))}
                {l.lab && i === l.lab.codeAt && (
                  <pre dir="ltr" style={{ textAlign: 'left', overflowX: 'auto', background: 'var(--surface-2)', borderRadius: 6, padding: 16, lineHeight: 1.7, fontSize: '.92rem' }}>
                    <code>{l.lab.code}</code>
                  </pre>
                )}
                {sec.table && (
                  <div style={{ overflowX: 'auto', margin: '16px 0' }}>
                    <table>
                      <thead><tr>{sec.table.head.map((h, j) => <th key={j}>{rich(h)}</th>)}</tr></thead>
                      <tbody>
                        {sec.table.rows.map((row, j) => (
                          <tr key={j}>{row.map((cell, k) => <td key={k}>{rich(cell)}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {sec.enrichment && (
                  <div className="enrich">
                    <span className="en-t">إضافة تثري الشرح · ليست من ملف المحاضرة</span>
                    <p style={{ margin: '8px 0 0' }}>{rich(sec.enrichment)}</p>
                  </div>
                )}
                {sec.points && sec.points.length > 0 && (
                  <div className="points-box">
                    <strong>النقاط الأساسية</strong>
                    <ol>
                      {sec.points.map((pt, j) => <li key={j}>{rich(pt)}</li>)}
                    </ol>
                  </div>
                )}
              </section>
            ))}

            <p className="no-print" style={{ marginTop: 26 }}>
              <Link href={`/subjects/${s.id}/lessons/${l.index}`}
                style={{ color: 'var(--subj-ink)', fontWeight: 700, textDecoration: 'none' }}>
                افتح الدرس: شرح وصوت وفيديو واختبار ←
              </Link>
            </p>
          </article>
        );
      })}

      <footer className="exam-strip no-print">
        <div>
          <h2>خلصت {s.titleAr}</h2>
          <p>جرّب امتحان المادة الشامل عشان تتأكد إن كل حاجة ثابتة.</p>
        </div>
        <div className="exam-actions">
          <Link className="btn-red" href={`/exams/${s.id}`}>ابدأ امتحان المادة</Link>
          <Link href={`/subjects/${s.id}`} style={{ fontWeight: 700, textDecoration: 'none' }}>صفحة المادة</Link>
        </div>
      </footer>
      </div>
    </main>
  );
}
