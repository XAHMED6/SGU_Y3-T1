import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject } from '@/lib/content';
import Quiz from '@/components/Quiz';
import { arNum } from '@/lib/arnum';

export function generateStaticParams() { return subjects.map(s => ({ id: s.id })); }

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const all = s.lectures.flatMap(l => l.quiz);
  const lectures = s.lectures.filter(l => l.kind === 'lecture');
  const labs = s.lectures.filter(l => l.kind === 'lab');
  const vars = { ['--subj' as any]: s.color } as React.CSSProperties;

  const Rows = ({ title, items }: { title: string; items: typeof lectures }) =>
    items.length ? (
      <section aria-label={title}>
        <h2 className="rows-head">{title}</h2>
        {items.map(l => (
          <Link key={l.index} className="plain-row" href={`/subjects/${s.id}/lessons/${l.index}#test`}>
            <span className="row-name">{l.titleAr}</span>
            <span className="row-meta">{arNum(l.quiz.length)} سؤال</span>
          </Link>
        ))}
      </section>
    ) : null;

  return (
    <main className="page-narrow subject-top" style={vars}>
      <Link href="/exams" className="back-corner">الاختبارات</Link>
      <header className="subject-head">
        <h1 className="subject-title">امتحان {s.titleAr}</h1>
        <p className="subject-sub">
          امتحان شامل للمادة كلها — {arNum(all.length)} سؤال، تصحيح فوري مع شرح
          ومراجعة للغلطات، وكل مرة ترتيب الأسئلة بيتغير.
        </p>
      </header>

      <Quiz questions={all} title={`امتحان ${s.titleAr} الشامل`} />

      <Rows title="اختبار كل محاضرة لوحدها" items={lectures} />
      <Rows title="اختبار كل لاب لوحده" items={labs} />

      <p style={{ marginTop: 40 }}>
        <Link href={`/subjects/${s.id}`} style={{ color: 'var(--subj-ink)', fontWeight: 700, textDecoration: 'none' }}>
          ارجع للمادة ودروسها
        </Link>
      </p>
    </main>
  );
}
