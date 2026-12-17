import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject } from '@/lib/content';
import Quiz from '@/components/Quiz';
import { IconCap, IconChevron, IconFlask } from '@/components/Icons';

export function generateStaticParams() { return subjects.map(s => ({ id: s.id })); }

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const all = s.lectures.flatMap(l => l.quiz);
  return (
    <main className="reading">
      <Link href="/exams" className="btn plain">→ الاختبارات</Link>
      <div className="rise">
        <p style={{ margin: '10px 0 0' }}><span className="code-pill ltr"
          style={{ ['--subj' as any]: s.color }}>{s.code}</span></p>
        <h1 className="large-title" style={{ marginTop: 10 }}>اختبار {s.titleAr}</h1>
        <p className="secondary" style={{ marginTop: 6 }}>
          اختبار شامل للمادة · {all.length} سؤال · تصحيح فوري مع شرح ومراجعة للغلطات
        </p>
      </div>
      <div style={{ marginTop: 22 }}>
        <Quiz questions={all} title={`اختبار ${s.titleAr} الشامل`} />
      </div>
      <h2 className="title2" style={{ margin: '36px 2px 14px' }}>اختبار كل درس لوحده</h2>
      <div className="list" style={{ ['--subj' as any]: s.color }}>
        {s.lectures.map(l => (
          <Link key={l.index} className="list-row" href={`/subjects/${s.id}/lessons/${l.index}`}>
            <span className={`lesson-num${l.kind === 'lab' ? ' lab' : ''}`} aria-hidden>
              {l.kind === 'lab' ? <IconFlask size={19} /> : <IconCap size={19} />}
            </span>
            <span className="row-main">
              <span className="row-title">{l.titleAr}</span>
              <span className="row-sub">{l.kind === 'lab' ? 'لاب عملي' : 'محاضرة'} · {l.quiz.length} سؤال</span>
            </span>
            <span className="chev"><IconChevron /></span>
          </Link>
        ))}
      </div>
    </main>
  );
}
