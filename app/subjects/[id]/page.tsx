import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube, PDF_PAGES } from '@/lib/content';
import SubjectClient from '@/components/SubjectClient';

export function generateStaticParams() { return subjects.map(s => ({ id: s.id })); }

export default async function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  return (
    <main>
      <SubjectClient
        id={s.id}
        titleAr={s.titleAr}
        subtitleAr={(s as any).subtitleAr as string | undefined}
        color={s.color}
        playlist={youtube[s.id]?.lessons.find(v => v.video)?.video ?? youtube[s.id]?.playlist ?? null}
        playlistUrl={youtube[s.id]?.playlist?.url}
        pdfPages={PDF_PAGES[s.id] ?? 0}
        totalSections={s.lectures.reduce((n, l) => n + l.sections.length, 0)}
        lessons={s.lectures.map(l => ({
          index: l.index,
          titleAr: l.titleAr,
          kind: l.kind,
          quizCount: l.quiz.length,
          sectionCount: l.sections.length,
        }))}
      />
    </main>
  );
}
