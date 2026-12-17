import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube } from '@/lib/content';
import VideoEmbed from '@/components/VideoEmbed';
import {
  IconBack, IconBook, IconCap, IconChevron, IconDoc, IconFlask,
  IconPencil, IconPlay, IconStar, SUBJECT_ICONS,
} from '@/components/Icons';

export function generateStaticParams() { return subjects.map(s => ({ id: s.id })); }

export default async function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const lectures = s.lectures.filter(l => l.kind === 'lecture');
  const labs = s.lectures.filter(l => l.kind === 'lab');
  const quiz = s.lectures.reduce((n, l) => n + l.quiz.length, 0);
  const important = s.lectures.reduce((n, l) => n + l.important.length, 0);
  const videos = youtube[s.id]?.lessons.filter(v => v.video).length ?? 0;
  const yt = youtube[s.id];
  const SubjectIcon = SUBJECT_ICONS[s.id] ?? IconBook;
  const vars = { ['--subj' as any]: s.color, ['--subj2' as any]: s.color2 };

  const Group = ({ title, items, lab }: { title: string; items: typeof lectures; lab?: boolean }) =>
    items.length ? (
      <section>
        <div className="group-head">
          <h2>{title}</h2>
          <span className="count">{items.length} {lab ? 'لاب' : 'محاضرة'}</span>
        </div>
        <div className="list" style={vars}>
          {items.map((l, i) => (
            <Link key={l.index} className="list-row" href={`/subjects/${s.id}/lessons/${l.index}`}>
              <span className={`lesson-num${lab ? ' lab' : ''}`} aria-hidden>{i + 1}</span>
              <span className="row-main">
                <span className="row-title">{l.titleAr}</span>
                <span className="row-sub">{l.titleEn}</span>
              </span>
              <span className="row-value">{l.quiz.length} سؤال</span>
              <span className="chev"><IconChevron /></span>
            </Link>
          ))}
        </div>
      </section>
    ) : null;

  return (
    <main>
      <Link href="/#subjects" className="back-link"><IconBack />كل المواد</Link>
      <header className="subject-hero rise" style={vars}>
        <span className="hero-watermark" aria-hidden><SubjectIcon size={230} /></span>
        <span className="art-icon" aria-hidden><SubjectIcon size={54} /></span>
        <h1>{s.titleAr}</h1>
        <p className="en">{s.code} · {s.titleEn}</p>
        <div className="meta">
          <span><IconCap size={16} />{lectures.length} محاضرة</span>
          {labs.length > 0 && <span><IconFlask size={16} />{labs.length} لاب عملي</span>}
          <span><IconPlay size={16} />{videos} فيديو شرح</span>
          <span><IconStar size={16} />{important} سؤال مهم</span>
        </div>
      </header>

      <div className="group-head"><h2>المادة كاملة</h2></div>
      <div className="list">
        <a className="list-row" href={`../../pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">
          <span className="icon-square" style={{ background: '#ff3b30' }} aria-hidden><IconDoc size={18} /></span>
          <span className="row-main">
            <span className="row-title">ملف المادة PDF</span>
            <span className="row-sub">معاد عمله بواجهة قراءة مريحة</span>
          </span>
          <span className="chev"><IconChevron /></span>
        </a>
        <Link className="list-row" href={`/read/${s.id}`}>
          <span className="icon-square" style={{ background: '#ff9500' }} aria-hidden><IconBook size={18} /></span>
          <span className="row-main">
            <span className="row-title">قراءة المادة كاملة</span>
            <span className="row-sub">كل الدروس في صفحة قراءة واحدة</span>
          </span>
          <span className="chev"><IconChevron /></span>
        </Link>
        <Link className="list-row" href={`/exams/${s.id}`}>
          <span className="icon-square" style={{ background: '#af52de' }} aria-hidden><IconPencil size={18} /></span>
          <span className="row-main">
            <span className="row-title">اختبار المادة الشامل</span>
            <span className="row-sub">تصحيح فوري مع شرح ومراجعة للغلطات</span>
          </span>
          <span className="row-value">{quiz} سؤال</span>
          <span className="chev"><IconChevron /></span>
        </Link>
      </div>

      {yt?.playlist && (
        <section>
          <div className="group-head"><h2>قائمة فيديوهات المادة</h2></div>
          <VideoEmbed video={yt.playlist} label="شاهد القائمة" />
        </section>
      )}

      <Group title="المحاضرات — شرح نظري" items={lectures} />
      <Group title="اللابات العملية — خطوات وكود ونتيجة" items={labs} lab />
    </main>
  );
}
