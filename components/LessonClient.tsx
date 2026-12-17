'use client';
/* Lecture/lab page — same cream simple system as the subject page.
   One plain flow: title, text links, video, «اسمع الشرح» girl-voice
   player + detailed explanation with diagrams, important questions,
   exam traps, lesson test, files, mark-done, prev/next. No mode cards. */
import Link from 'next/link';
import Narration from './Narration';
import Quiz from './Quiz';
import VideoEmbed from './VideoEmbed';
import { MarkDoneButton } from './Progress';
import { FavoriteButton, LessonNotes } from './Personal';
import { useEffect } from 'react';
import { arNum } from '@/lib/arnum';
import { IconPlay } from './Icons';
import type { NarrSection } from '@/lib/narration';
import type { ImportantQ, LabGuide, QuizQ, VideoInfo } from '@/lib/types';

export interface LessonClientProps {
  subjectId: string; subjectCode: string; subjectTitleAr: string;
  color: string; color2: string;
  index: number; titleAr: string; titleEn: string; kind: 'lecture' | 'lab';
  posInKind: number; totalInKind: number;
  narrationSections: NarrSection[];
  labGuide: LabGuide | null;
  important: ImportantQ[];
  quiz: QuizQ[];
  traps: { section: string; text: string }[];
  files: { label: string; href: string }[];
  summaryPdf: { ar?: string; bi?: string; en?: string } | null;
  remadePdfHref: string;
  video: VideoInfo | null;
  videoIsLesson: boolean;
  searchUrl?: string;
  prev: { index: number; titleAr: string } | null;
  next: { index: number; titleAr: string } | null;
}

const SUMMARY_BASE = 'https://ahmedmo701.github.io/sgu-book/assets/';

export default function LessonClient(p: LessonClientProps) {
  const lab = p.kind === 'lab';
  const vars = { ['--subj' as any]: p.color } as React.CSSProperties;
  const meta = {
    subjectId: p.subjectId, subjectTitle: p.subjectTitleAr, color: p.color,
    lessonIndex: p.index, lessonTitle: p.titleAr, sectionIndex: null, sectionTitle: null,
  };
  // Arriving from search/favorites: open the targeted important question.
  useEffect(() => {
    const m = window.location.hash.match(/^#q-(\d+)$/);
    if (m) {
      const el = document.getElementById(`q-${m[1]}`) as HTMLDetailsElement | null;
      if (el) { el.open = true; el.scrollIntoView({ block: 'center' }); }
    }
  }, []);
  const links: [string, string][] = [
    ['#video', 'الفيديو'],
    ['#listen', 'اسمع الشرح'],
    ['#explain', 'الشرح المفصّل'],
    ...(p.important.length ? [['#questions', 'الأسئلة المهمة'] as [string, string]] : []),
    ...(p.traps.length ? [['#traps', 'فخاخ الامتحان'] as [string, string]] : []),
    ['#test', lab ? 'اختبار اللاب' : 'اختبار المحاضرة'],
    ['#files', 'الملفات'],
    ['#notes', 'ملاحظاتي'],
  ];

  return (
    <div className="page-narrow subject-top" style={vars}>
      <Link href={`/subjects/${p.subjectId}`} className="back-corner">{p.subjectTitleAr}</Link>

      <header className="subject-head" style={{ marginBottom: 0 }}>
        <h1 className="subject-title" style={{ fontSize: 'clamp(1.8rem,4.5vw,2.6rem)' }}>{p.titleAr}</h1>
        <p className="subject-sub">
          {lab ? 'لاب عملي' : 'محاضرة'} {arNum(p.posInKind)} من {arNum(p.totalInKind)}
          {' · '}{arNum(p.narrationSections.length)} أقسام شرح
          {' · '}{arNum(p.quiz.length)} سؤال اختبار
        </p>
        <div style={{ marginTop: 14 }}>
          <FavoriteButton meta={meta} label />
        </div>
      </header>

      <nav className="lecture-links" aria-label="أقسام الدرس">
        {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>

      <section id="video" className="lecture-section" style={{ marginTop: 8 }} aria-label="فيديو الشرح">
        <h2>الفيديو</h2>
        {p.video ? (
          <>
            <VideoEmbed video={p.video} label="شاهد الفيديو" />
            <p className="video-caption">
              {p.videoIsLesson ? 'فيديو الدرس' : 'قائمة فيديوهات المادة'} · {p.video.title} · {p.video.channel} ·{' '}
              <a href={p.video.url} target="_blank" rel="noreferrer">افتح على YouTube</a>
            </p>
          </>
        ) : p.searchUrl ? (
          <p className="secondary" style={{ lineHeight: 1.9 }}>
            لسه مفيش فيديو مربوط بالدرس ده.{' '}
            <a href={p.searchUrl} target="_blank" rel="noreferrer"
              style={{ color: 'var(--subj-ink)', fontWeight: 700 }}>
              <IconPlay size={16} /> ابحث عن فيديو الدرس على YouTube
            </a>
          </p>
        ) : (
          <p className="secondary">لا يوجد فيديو مرتبط بعد — الشرح والصوت موجودين هنا.</p>
        )}
      </section>

      <div id="listen" style={{ scrollMarginTop: 26 }}>
        <span id="explain" style={{ scrollMarginTop: 26 }} />
        <Narration subjectId={p.subjectId} subjectTitle={p.subjectTitleAr} lessonTitle={p.titleAr} lectureIndex={p.index} color={p.color}
          lab={p.labGuide} sections={p.narrationSections} />
      </div>

      {p.important.length > 0 && (
        <section id="questions" className="lecture-section" aria-label="الأسئلة المهمة">
          <h2>الأسئلة المهمة <span className="count">({arNum(p.important.length)} سؤال)</span></h2>
          {p.important.map((q, i) => (
            <details key={i} id={`q-${i}`} className="qa">
              <summary>{arNum(i + 1)}. {q.q}</summary>
              <p>{q.a}</p>
            </details>
          ))}
        </section>
      )}

      {p.traps.length > 0 && (
        <section id="traps" className="lecture-section" aria-label="فخاخ الامتحان">
          <h2>فخاخ الامتحان</h2>
          {p.traps.map((t, i) => (
            <div key={i} className="trap-box">
              <span className="trap-from">فخ {arNum(i + 1)} · {t.section}</span>
              {t.text.replace(/\*\*/g, '')}
            </div>
          ))}
        </section>
      )}

      <section id="test" className="lecture-section" aria-label="اختبار الدرس">
        <h2>{lab ? 'اختبار اللاب' : 'اختبار المحاضرة'} <span className="count">({arNum(p.quiz.length)} سؤال)</span></h2>
        <Quiz questions={p.quiz} title={p.titleAr} />
      </section>

      <section id="files" className="lecture-section" aria-label="ملفات PDF">
        <h2>الملفات</h2>
        {p.files.map((f, i) => (
          <a key={i} className="plain-row" href={f.href} target="_blank" rel="noreferrer">
            <span className="row-name ltr" style={{ textAlign: 'start' }}>{f.label}</span>
            <span className="row-meta">PDF</span>
          </a>
        ))}
        {p.summaryPdf?.ar && (
          <a className="plain-row" href={`${SUMMARY_BASE}${p.summaryPdf.ar}`} target="_blank" rel="noreferrer">
            <span className="row-name">ملخص {lab ? 'اللاب' : 'المحاضرة'} بالعربي</span>
            <span className="row-meta">PDF</span>
          </a>
        )}
        <Link className="plain-row" href={p.remadePdfHref} target="_blank" rel="noreferrer">
          <span className="row-name">الكتاب الكامل للمادة</span>
          <span className="row-meta">PDF</span>
        </Link>
        {p.summaryPdf && (p.summaryPdf.bi || p.summaryPdf.en) && (
          <p className="footnote" style={{ marginTop: 12, lineHeight: 1.9 }}>
            نسخ تانية من الملخص:{' '}
            {p.summaryPdf.bi && (
              <a href={`${SUMMARY_BASE}${p.summaryPdf.bi}`} target="_blank" rel="noreferrer"
                style={{ color: 'var(--subj-ink)', fontWeight: 700 }}>عربي + English</a>
            )}
            {p.summaryPdf.bi && p.summaryPdf.en ? ' · ' : ''}
            {p.summaryPdf.en && (
              <a href={`${SUMMARY_BASE}${p.summaryPdf.en}`} target="_blank" rel="noreferrer"
                style={{ color: 'var(--subj-ink)', fontWeight: 700 }}>English only</a>
            )}
          </p>
        )}
      </section>

      <LessonNotes meta={meta} />

      <div style={{ marginTop: 48 }}>
        <MarkDoneButton subjectId={p.subjectId} index={p.index} />
      </div>

      <nav className="prev-next" aria-label="الدرس السابق والتالي">
        {p.prev
          ? <Link href={`/subjects/${p.subjectId}/lessons/${p.prev.index}`}>→ الدرس السابق</Link>
          : <span />}
        {p.next && <Link href={`/subjects/${p.subjectId}/lessons/${p.next.index}`}>الدرس التالي ←</Link>}
      </nav>
    </div>
  );
}
