import Link from 'next/link';
import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube } from '@/lib/content';
import VideoEmbed from '@/components/VideoEmbed';
import Quiz from '@/components/Quiz';
import Narration from '@/components/Narration';
import { buildNarrationSections } from '@/lib/narration';
import { IconBack, IconCap, IconFlask } from '@/components/Icons';

export function generateStaticParams() {
  return subjects.flatMap(s => s.lectures.map(l => ({ id: s.id, index: String(l.index) })));
}

export default async function LessonPage({ params }: { params: Promise<{ id: string; index: string }> }) {
  const { id, index } = await params;
  const s = getSubject(id);
  const l = s?.lectures[Number(index)];
  if (!s || !l) notFound();
  const yt = youtube[s.id]?.lessons.find(v => v.index === l.index);
  const video = yt?.video || youtube[s.id]?.playlist;
  const lab = l.kind === 'lab';

  return (
    <main className="reading">
      <Link href={`/subjects/${s.id}`} className="back-link"><IconBack />{s.code} · {s.titleAr}</Link>
      <header className="lesson-head rise">
        <p style={{ margin: '8px 0 0' }}>
          <span className={`chip ${lab ? 'lab' : 'lec'}`}>
            {lab ? <IconFlask size={15} /> : <IconCap size={15} />}
            {lab ? 'لاب عملي — خطوات وكود ونتيجة' : 'محاضرة — شرح نظري'}
          </span>
        </p>
        <h1 className="large-title" style={{ marginTop: 12 }}>{l.titleAr}</h1>
        <p className="secondary ltr" style={{ textAlign: 'start', marginTop: 6 }}>{l.titleEn}</p>
      </header>

      <nav className="segmented lesson-nav material" aria-label="أقسام الدرس"
        style={{ padding: 3, borderRadius: 11, boxShadow: 'var(--shadow-card)' }}>
        <a href="#video">الفيديو</a>
        <a href="#listen">الصوت</a>
        <a href="#questions">الأسئلة</a>
        <a href="#test">الاختبار</a>
      </nav>

      <section id="video" style={{ margin: '26px 0 0', scrollMarginTop: 130 }}>
        <div className="group-head" style={{ marginTop: 0 }}><h2>فيديو الشرح</h2></div>
        {video ? (
          <>
            <VideoEmbed video={video} label="شاهد الفيديو" />
            <p className="footnote" style={{ marginTop: 10 }}>
              {yt?.video ? 'فيديو الدرس' : 'فيديو/قائمة المادة'} · {video.channel} ·{' '}
              <a href={video.url} target="_blank" rel="noreferrer"
                style={{ color: 'var(--accent-text)', fontWeight: 600 }}>
                افتح على YouTube
              </a>
            </p>
          </>
        ) : yt?.searchUrl ? (
          <a className="btn tinted" href={yt.searchUrl} target="_blank" rel="noreferrer">
            ابحث عن فيديو الدرس على YouTube
          </a>
        ) : (
          <p className="secondary">لا يوجد فيديو مرتبط بعد.</p>
        )}
      </section>

      <div id="listen" style={{ scrollMarginTop: 120 }}>
        <Narration subjectId={s.id} lectureIndex={l.index} color={s.color} lab={l.lab}
          sections={buildNarrationSections(
            l.sections.map(sec => ({
              title: sec.title, bodyAr: sec.bodyAr, points: sec.points, paras: sec.paras,
              diagramAfter: sec.diagramAfter, table: sec.table, enrichment: sec.enrichment,
            })),
            { subjectId: s.id, lectureIndex: l.index, kind: l.kind },
          )} />
      </div>

      {l.important.length > 0 && (
        <section id="questions" style={{ scrollMarginTop: 130 }}>
          <div className="group-head">
            <h2>الأسئلة المهمة</h2>
            <span className="count">{l.important.length} سؤال</span>
          </div>
          <div className="list">
            {l.important.map((q, i) => (
              <details key={i} className="list-row">
                <summary>{q.q}</summary>
                <p>{q.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section id="test" style={{ scrollMarginTop: 130 }}>
        <div className="group-head">
          <h2>اختبار الدرس</h2>
          <span className="count">{l.quiz.length} سؤال</span>
        </div>
        <Quiz questions={l.quiz} title={l.titleAr} />
      </section>

      <nav className="prev-next">
        {l.index > 0
          ? <Link className="btn tinted" href={`/subjects/${s.id}/lessons/${l.index - 1}`}>الدرس السابق</Link>
          : <span />}
        {l.index < s.lectures.length - 1 && (
          <Link className="btn tinted" href={`/subjects/${s.id}/lessons/${l.index + 1}`}>الدرس التالي</Link>
        )}
      </nav>
    </main>
  );
}
