import Link from 'next/link';
import { subjects, totals } from '@/lib/content';
import { arNum } from '@/lib/arnum';

export default function Exams() {
  return (
    <main className="page-narrow" style={{ paddingTop: 44 }}>
      <Link href="/#subjects" className="back-corner" style={{ position: 'static' }}>كل المواد</Link>
      <h1 className="subject-title" style={{ color: 'var(--text)', marginTop: 14 }}>الاختبارات</h1>
      <p className="subject-sub">
        اختر مادة وابدأ امتحانها الشامل — {arNum(totals.questions)} سؤال بتصحيح فوري وشرح ومراجعة للغلطات.
      </p>
      <div style={{ marginTop: 26 }}>
        {subjects.map(s => {
          const quiz = s.lectures.reduce((n, l) => n + l.quiz.length, 0);
          return (
            <Link key={s.id} className="plain-row" href={`/exams/${s.id}`}
              style={{ ['--subj' as any]: s.color }}>
              <span className="row-name" style={{ color: `color-mix(in srgb, ${s.color} 76%, #2b2118)` }}>
                امتحان {s.titleAr}
              </span>
              <span className="row-meta">{arNum(quiz)} سؤال · ابدأ الامتحان</span>
            </Link>
          );
        })}
      </div>
      <p className="footnote" style={{ marginTop: 26, lineHeight: 1.9 }}>
        عايز اختبار درس معين؟ افتح المادة واختار الدرس، هتلاقي اختباره تحت الشرح على طول.
      </p>
    </main>
  );
}
