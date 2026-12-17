import Link from 'next/link';
import { subjects, totals } from '@/lib/content';
import { IconBook, IconChevron, SUBJECT_ICONS } from '@/components/Icons';

export default function Exams() {
  return (
    <main className="reading">
      <header className="page-head rise">
        <p className="eyebrow">تصحيح فوري وشرح ومراجعة للغلطات</p>
        <h1 className="large-title">الاختبارات</h1>
        <p className="sub">
          اختر مادة وابدأ اختبارها الشامل، أو ادخل أي درس واختبر نفسك فيه لوحده.
          عندك {totals.questions} سؤال جاهز.
        </p>
      </header>

      <div className="group-head"><h2>اختبار كل مادة</h2></div>
      <div className="list">
        {subjects.map(s => {
          const SubjectIcon = SUBJECT_ICONS[s.id] ?? IconBook;
          const quiz = s.lectures.reduce((n, l) => n + l.quiz.length, 0);
          return (
            <Link key={s.id} className="list-row" href={`/exams/${s.id}`}>
              <span className="icon-square" aria-hidden
                style={{ background: `linear-gradient(150deg,${s.color2},${s.color})`, width: 38, height: 38, borderRadius: 10 }}>
                <SubjectIcon size={21} />
              </span>
              <span className="row-main">
                <span className="row-title">اختبار {s.titleAr}</span>
                <span className="row-sub">{s.titleEn} · {s.lectures.length} درس</span>
              </span>
              <span className="row-value">{quiz} سؤال</span>
              <span className="chev"><IconChevron /></span>
            </Link>
          );
        })}
      </div>

      <p className="footnote" style={{ marginTop: 18, lineHeight: 1.8 }}>
        عايز اختبار درس معين؟ افتح المادة واختار الدرس، هتلاقي اختباره تحت الشرح في نفس الصفحة.
      </p>
    </main>
  );
}
