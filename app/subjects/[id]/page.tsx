import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube } from '@/lib/content';
import VideoEmbed from '@/components/VideoEmbed';
import {
  IconBook, IconCap, IconChevron, IconDoc, IconFlask, IconPencil,
  IconPlay, IconStar, SUBJECT_ICONS,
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
          <span className="g-ic" aria-hidden style={{
            background: lab
              ? 'linear-gradient(135deg,#0a84ff,#64d2ff)'
              : `linear-gradient(135deg,${s.color},${s.color2})`,
          }}>{lab ? <IconFlask size={20} /> : <IconCap size={20} />}</span>
          <h2 className="title2">{title}</h2>
          <span className="footnote">{items.length} {lab ? 'لاب' : 'محاضرة'}</span>
        </div>
        <div className="list" style={vars}>
          {items.map((l, i) => (
            <Link key={l.index} className="list-row" href={`/subjects/${s.id}/lessons/${l.index}`}>
              <span className={`lesson-num${lab ? ' lab' : ''}`} aria-hidden>{i + 1}</span>
              <span className="row-main">
                <span className="row-title">{l.titleAr}</span>
                <span className="row-sub">{l.titleEn} · {l.sections.length} أقسام شرح · {l.quiz.length} سؤال اختبار</span>
              </span>
              <span className={`chip ${lab ? 'lab' : 'lec'}`}>{lab ? 'لاب عملي' : 'محاضرة'}</span>
              <span className="chev"><IconChevron /></span>
            </Link>
          ))}
        </div>
      </section>
    ) : null;

  return (
    <main>
      <Link href="/" className="btn plain">→ كل المواد</Link>
      <div className="card subject-hero rise" style={{ ...vars, marginTop: 8 }}>
        <div className="subject-hero-top">
          <span className="icon-tile" style={{ width: 68, height: 68, borderRadius: 20 }} aria-hidden>
            <SubjectIcon size={34} />
          </span>
          <div>
            <span className="code-pill ltr">{s.code}</span>
            <h1 className="large-title" style={{ marginTop: 6 }}>{s.titleAr}</h1>
            <p className="secondary" style={{ margin: '4px 0 0' }}>{s.titleEn}</p>
          </div>
        </div>
        <div className="subject-stats">
          <span className="chip"><IconCap size={15} />{lectures.length} محاضرة</span>
          {labs.length > 0 && <span className="chip lab"><IconFlask size={15} />{labs.length} لاب عملي</span>}
          <span className="chip"><IconPlay size={15} />{videos} فيديو شرح</span>
          <span className="chip"><IconStar size={15} />{important} سؤال مهم</span>
          <span className="chip"><IconPencil size={15} />{quiz} سؤال اختبار</span>
        </div>
        <div className="hero-actions">
          <a className="btn" style={{ background: s.color }} href={`../../pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">
            <IconDoc size={18} />ملف المادة PDF
          </a>
          <Link className="btn tinted" href={`/read/${s.id}`}><IconBook size={18} />قراءة المادة كاملة</Link>
          <Link className="btn tinted" href={`/exams/${s.id}`}><IconPencil size={18} />اختبار المادة ({quiz})</Link>
        </div>
      </div>

      {yt?.playlist && (
        <section>
          <div className="group-head">
            <span className="g-ic" aria-hidden style={{ background: 'linear-gradient(135deg,#ff3b30,#ff6961)' }}>
              <IconPlay size={20} />
            </span>
            <h2 className="title2">قائمة فيديوهات المادة</h2>
          </div>
          <VideoEmbed video={yt.playlist} label="شاهد القائمة" />
        </section>
      )}

      <Group title="المحاضرات" items={lectures} />
      <Group title="اللابات العملية" items={labs} lab />
    </main>
  );
}
