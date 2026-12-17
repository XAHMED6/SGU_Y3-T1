import Link from 'next/link';
import { subjects, totals } from '@/lib/content';
import { IconBook, IconChevron, IconPencil, SUBJECT_ICONS } from '@/components/Icons';

export default function Exams() {
  return (
    <main>
      <section className="hero rise">
        <p className="eyebrow">تصحيح فوري وشرح ومراجعة للغلطات</p>
        <h1>الاختبارات</h1>
        <p className="lede">اختر مادة وابدأ اختبارها الشامل، أو ادخل أي درس واختبر نفسك فيه لوحده. عندك {totals.questions} سؤال جاهز.</p>
      </section>
      <div className="grid" style={{ marginTop: 26 }}>
        {subjects.map((s, i) => {
          const SubjectIcon = SUBJECT_ICONS[s.id] ?? IconBook;
          const quiz = s.lectures.reduce((n, l) => n + l.quiz.length, 0);
          return (
            <article key={s.id} className="subject-card rise"
              style={{ ['--subj' as any]: s.color, ['--subj2' as any]: s.color2, animationDelay: `${i * 60}ms` }}>
              <div className="subject-top">
                <span className="icon-tile" aria-hidden><SubjectIcon size={29} /></span>
                <div>
                  <span className="code-pill ltr">{s.code}</span>
                  <h2 className="subject-name">
                    <Link href={`/exams/${s.id}`} aria-label={`اختبار ${s.titleAr}`}>اختبار {s.titleAr}</Link>
                  </h2>
                  <div className="subject-en">{s.titleEn}</div>
                </div>
              </div>
              <div className="subject-stats">
                <span className="chip"><IconPencil size={15} />{quiz} سؤال</span>
                <span className="chip">{s.lectures.length} درس</span>
              </div>
              <div className="subject-actions" style={{ gridTemplateColumns: '1fr' }}>
                <Link className="act-main" href={`/exams/${s.id}`}>
                  <IconPencil size={16} />ابدأ اختبار المادة
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <p className="footnote" style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 6 }}>
        عايز اختبار درس معين؟ افتح المادة واختار الدرس، هتلاقي اختباره تحت الشرح
        <span className="chev" style={{ marginInlineStart: 0 }}><IconChevron size={14} /></span>
      </p>
    </main>
  );
}
