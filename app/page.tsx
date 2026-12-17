import HomeClient from '@/components/HomeClient';
import { subjects, totals, youtube } from '@/lib/content';

export default function Home() {
  const summaries = subjects.map(s => ({
    id: s.id, code: s.code, titleAr: s.titleAr, titleEn: s.titleEn,
    color: s.color, color2: s.color2,
    lectures: s.lectures.filter(l => l.kind === 'lecture').length,
    labs: s.lectures.filter(l => l.kind === 'lab').length,
    quiz: s.lectures.reduce((n, l) => n + l.quiz.length, 0),
    important: s.lectures.reduce((n, l) => n + l.important.length, 0),
    videos: youtube[s.id]?.lessons.filter(v => v.video).length ?? 0,
  }));
  const searchIndex = subjects.flatMap(s => s.lectures.map(l => ({
    subjectId: s.id, code: s.code, index: l.index, kind: l.kind,
    titleAr: l.titleAr, titleEn: l.titleEn,
  })));
  return <HomeClient subjects={summaries} searchIndex={searchIndex} totals={totals} />;
}
