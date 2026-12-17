'use client';
/* Subject page — frame-015/018: cream surface, thin subject-color top
   border, big subject-color title, video right, two plain white book
   cards left, plain lecture rows, cream exam strip at the bottom. */
import Link from 'next/link';
import VideoEmbed from './VideoEmbed';
import Motif from './Motif';
import { subjectPercent, useDone } from './Progress';
import type { VideoInfo } from '@/lib/types';
import { arNum } from '@/lib/arnum';

export interface SubjectLessonLite {
  index: number; titleAr: string; kind: 'lecture' | 'lab';
  quizCount: number; sectionCount: number;
}
export interface SubjectClientProps {
  id: string; titleAr: string; subtitleAr?: string;
  color: string; lessons: SubjectLessonLite[];
  playlist: VideoInfo | null; playlistUrl?: string; pdfPages: number; totalSections: number;
}


export default function SubjectClient(p: SubjectClientProps) {
  const { done, isDone } = useDone();
  const lectures = p.lessons.filter(l => l.kind === 'lecture');
  const labs = p.lessons.filter(l => l.kind === 'lab');
  const quizTotal = p.lessons.reduce((n, l) => n + l.quizCount, 0);
  const pct = subjectPercent(done, p.id, p.lessons.length);
  const vars = { ['--subj' as any]: p.color } as React.CSSProperties;

  const Rows = ({ title, items }: { title: string; items: SubjectLessonLite[] }) =>
    items.length ? (
      <section aria-label={title}>
        <h2 className="rows-head">{title}</h2>
        {items.map((l, i) => {
          const is = isDone(`${p.id}/${l.index}`);
          return (
            <Link key={l.index} className="plain-row" style={{ ['--i' as any]: i }} href={`/subjects/${p.id}/lessons/${l.index}`}>
              <span className="row-name">
                {l.titleAr}
                {is && <span className="done-mark" title="خلّصت الدرس ده"> ✓</span>}
              </span>
              <span className="row-meta">{arNum(l.sectionCount)} أقسام · {arNum(l.quizCount)} سؤال</span>
            </Link>
          );
        })}
      </section>
    ) : null;

  return (
    <div className="page subject-top" style={vars}>
      <Link href="/#subjects" className="back-corner">كل المواد</Link>

      <header className="subject-head">
        <span className="subject-motif" aria-hidden><Motif id={p.id} /></span>
        <h1 className="subject-title">{p.titleAr}</h1>
        {p.subtitleAr && <p className="subject-sub">{p.subtitleAr}</p>}
        {pct > 0 && <p className="progress-note">أنجزت <b>{arNum(pct)}٪</b> من المادة</p>}
      </header>

      <div className="subject-grid">
        <div>
          {p.playlist ? (
            <>
              <VideoEmbed video={p.playlist} label="شاهد قائمة فيديوهات المادة" />
              <p className="video-caption">
                {p.playlist.title} · {p.playlist.channel} ·{' '}
                <a href={p.playlistUrl ?? p.playlist.url} target="_blank" rel="noreferrer">قائمة فيديوهات المادة على YouTube</a>
              </p>
            </>
          ) : (
            <div className="card"><p className="secondary" style={{ margin: 0 }}>فيديوهات المادة هتظهر هنا قريبًا.</p></div>
          )}
        </div>
        <div className="book-cards">
          {/* next/link adds the /SGU_Y3-T1 basePath; a relative ../../ href
              broke whenever the subject URL had no trailing slash. */}
          <Link className="book-card" href={`/pdfs/${p.id}.pdf`} target="_blank" rel="noreferrer">
            <h3>الكتاب الكامل</h3>
            <p>{arNum(p.pdfPages)} صفحة PDF · الشرح المفصّل للمادة كلها</p>
            <span className="book-card-open">افتح الكتاب ←</span>
          </Link>
          <Link className="book-card" href={`/read/${p.id}`}>
            <h3>الملخص</h3>
            <p>{arNum(p.totalSections)} قسم شرح · اقرأ المادة كلها في صفحة واحدة</p>
            <span className="book-card-open">اقرأ الملخص ←</span>
          </Link>
        </div>
      </div>

      <Rows title="المحاضرات" items={lectures} />
      <Rows title="اللابات العملية" items={labs} />

      <section className="exam-strip" aria-label="امتحان المادة">
        <div>
          <h2>امتحان المادة</h2>
          <p>{arNum(quizTotal)} سؤال من كل المحاضرات، وكل إجابة معاها شرحها — كل مرة أسئلة مختلفة.</p>
        </div>
        <div className="exam-actions">
          <span className="exam-count">كل الأسئلة ({arNum(quizTotal)})</span>
          <Link className="btn-red" href={`/exams/${p.id}`}>ابدأ الامتحان</Link>
        </div>
      </section>
    </div>
  );
}
