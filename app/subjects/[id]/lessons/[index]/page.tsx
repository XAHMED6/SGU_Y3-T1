import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube } from '@/lib/content';
import { buildNarrationSections } from '@/lib/narration';
import LessonClient from '@/components/LessonClient';

export function generateStaticParams() {
  return subjects.flatMap(s => s.lectures.map(l => ({ id: s.id, index: String(l.index) })));
}

const FILES_BASE = 'https://ahmedmo701.github.io/sgu-book/assets/files/';

export default async function LessonPage({ params }: { params: Promise<{ id: string; index: string }> }) {
  const { id, index } = await params;
  const s = getSubject(id);
  const l = s?.lectures[Number(index)];
  if (!s || !l) notFound();

  const yt = youtube[s.id]?.lessons.find(v => v.index === l.index);
  const video = yt?.video || youtube[s.id]?.playlist || null;
  const sameKind = s.lectures.filter(x => x.kind === l.kind);
  const traps = l.sections.flatMap(sec =>
    (sec.paras ?? [])
      .filter(par => par.kind === 'trap')
      .map(par => ({ section: sec.title, text: par.text })),
  );
  const prev = l.index > 0 ? s.lectures[l.index - 1] : null;
  const next = l.index < s.lectures.length - 1 ? s.lectures[l.index + 1] : null;

  return (
    <main>
      <LessonClient
        subjectId={s.id}
        subjectCode={s.code}
        subjectTitleAr={s.titleAr}
        color={s.color}
        color2={s.color2}
        index={l.index}
        titleAr={l.titleAr}
        titleEn={l.titleEn}
        kind={l.kind}
        posInKind={sameKind.indexOf(l) + 1}
        totalInKind={sameKind.length}
        labGuide={l.lab ?? null}
        narrationSections={buildNarrationSections(
          l.sections.map(sec => ({
            title: sec.title, bodyAr: sec.bodyAr, points: sec.points, paras: sec.paras,
            diagramAfter: sec.diagramAfter, table: sec.table, enrichment: sec.enrichment,
          })),
          { subjectId: s.id, lectureIndex: l.index, kind: l.kind },
        )}
        important={l.important}
        quiz={l.quiz}
        traps={traps}
        files={(l.files ?? []).map(f => ({
          label: f.label,
          href: `${FILES_BASE}${s.id}/${f.dest}`,
        }))}
        summaryPdf={((l as any).summaryPdf ?? null) as { ar?: string; bi?: string; en?: string } | null}
        remadePdfHref={`../../../../pdfs/${s.id}.pdf`}
        video={video}
        videoIsLesson={Boolean(yt?.video)}
        searchUrl={yt?.searchUrl}
        prev={prev ? { index: prev.index, titleAr: prev.titleAr } : null}
        next={next ? { index: next.index, titleAr: next.titleAr } : null}
      />
    </main>
  );
}
