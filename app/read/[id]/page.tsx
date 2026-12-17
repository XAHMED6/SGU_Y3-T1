import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject } from '@/lib/content';
import PrintButton from '@/components/PrintButton';
import { IconBack, IconBook, IconCap, IconDoc, IconFlask, SUBJECT_ICONS } from '@/components/Icons';

export function generateStaticParams() { return subjects.map(s => ({ id: s.id })); }

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const SubjectIcon = SUBJECT_ICONS[s.id] ?? IconBook;
  const vars = { ['--subj' as any]: s.color, ['--subj2' as any]: s.color2 };
  return (
    <main className="reading">
      <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Link href={`/subjects/${s.id}`} className="back-link"><IconBack />{s.code} · {s.titleAr}</Link>
        <span style={{ marginInlineStart: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a className="btn" style={{ background: s.color }} href={`../../pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">
            <IconDoc size={18} />افتح PDF المادة
          </a>
          <PrintButton />
        </span>
      </div>
      <header className="card read-cover rise" style={{ ...vars, marginTop: 14 }}>
        <span className="art-icon" aria-hidden><SubjectIcon size={58} /></span>
        <h1 className="large-title" style={{ marginTop: 14 }}>{s.titleAr}</h1>
        <p className="en" style={{ marginTop: 4 }}>{s.code} · {s.titleEn} · {s.lectures.length} محاضرة ولاب</p>
      </header>
      <nav className="card toc" style={{ marginTop: 18 }} aria-label="المحتويات">
        <h2 className="title2">المحتويات</h2>
        <ol>
          {s.lectures.map(l => (
            <li key={l.index}>
              <a href={`#lesson-${l.index}`}>{l.titleAr}</a>
              <span className="footnote"> · {l.kind === 'lab' ? 'لاب عملي' : 'محاضرة'}</span>
            </li>
          ))}
        </ol>
      </nav>
      {s.lectures.map(l => (
        <article key={l.index} id={`lesson-${l.index}`} className="explanation" style={{ marginTop: 52 }}>
          <p>
            <span className={`chip ${l.kind === 'lab' ? 'lab' : 'lec'}`}>
              {l.kind === 'lab' ? <IconFlask size={15} /> : <IconCap size={15} />}
              {l.kind === 'lab' ? 'لاب عملي' : 'محاضرة'}
            </span>
          </p>
          <h2 className="title1" style={{ marginTop: 10 }}>{l.titleAr}</h2>
          <p className="secondary ltr" style={{ textAlign: 'start' }}>{l.titleEn}</p>
          {l.sections.map((sec, i) => (
            <section key={i}>
              <h3>{sec.title}</h3>
              {sec.bodyAr.split(/\n{2,}/).map((p, j) => <p key={j}>{p}</p>)}
            </section>
          ))}
        </article>
      ))}
    </main>
  );
}
