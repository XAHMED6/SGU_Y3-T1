'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSettings } from './Providers';
import {
  IconBook, IconCap, IconChevron, IconDoc, IconFlask, IconPencil,
  IconPlay, IconSearch, IconStar, SUBJECT_ICONS,
} from './Icons';

type Summary = {
  id: string; code: string; titleAr: string; titleEn: string;
  color: string; color2: string; lectures: number; labs: number;
  quiz: number; important: number; videos: number;
};
type SearchItem = { subjectId: string; code: string; index: number; kind: string; titleAr: string; titleEn: string };

export default function HomeClient({ subjects, searchIndex, totals }:
  { subjects: Summary[]; searchIndex: SearchItem[]; totals: any }) {
  const { lang } = useSettings();
  const ar = lang === 'ar';
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const needle = q.trim().toLowerCase();
    return searchIndex
      .filter(l => (l.titleAr + ' ' + l.titleEn + ' ' + l.code).toLowerCase().includes(needle))
      .slice(0, 12);
  }, [q, searchIndex]);

  return (
    <main>
      <section className="hero rise">
        <p className="eyebrow">{ar ? 'شرح المنهج كله، بهدوء ووضوح' : 'The whole curriculum, calmly explained'}</p>
        <h1>{ar ? 'ذاكر موادك الستة من مكان واحد' : 'Study all six subjects in one place'}</h1>
        <p className="lede">{ar
          ? 'كل مادة فيها دروسها وفيديوهاتها وملف PDF معاد عمله بواجهة قراءة مريحة واختبار خاص بيها. المحاضرات لوحدها واللابات لوحدها، وكل حاجة في مكانها.'
          : 'Every subject has its lessons and videos, a remade readable PDF, and its own test. Lectures and labs are kept apart, everything in its place.'}</p>
        <div className="hero-stats">
          <span className="chip"><IconCap size={16} />{totals.lectures} {ar ? 'محاضرة' : 'lectures'}</span>
          <span className="chip"><IconFlask size={16} />{totals.labs} {ar ? 'لاب عملي' : 'labs'}</span>
          <span className="chip"><IconStar size={16} />{totals.important} {ar ? 'سؤال مهم' : 'important questions'}</span>
          <span className="chip"><IconPencil size={16} />{totals.questions} {ar ? 'سؤال اختبار' : 'test questions'}</span>
          <Link className="btn" href="/exams"><IconPencil size={17} />{ar ? 'ادخل الاختبارات' : 'Take a test'}</Link>
        </div>
        <div className="searchbox">
          <IconSearch size={20} />
          <input type="search" value={q} onChange={e => setQ(e.target.value)}
            aria-label={ar ? 'ابحث عن محاضرة أو لاب' : 'Search lessons'}
            placeholder={ar ? 'ابحث عن محاضرة أو لاب…' : 'Search lessons…'} />
        </div>
        {results.length > 0 && (
          <div className="list search-results">
            {results.map(l => (
              <Link key={l.subjectId + l.index} className="list-row"
                href={`/subjects/${l.subjectId}/lessons/${l.index}`}>
                <span className="lesson-num" aria-hidden>{l.kind === 'lab' ? <IconFlask size={19} /> : <IconCap size={19} />}</span>
                <span className="row-main">
                  <span className="row-title">{ar ? l.titleAr : l.titleEn}</span>
                  <span className="row-sub ltr">{l.code}</span>
                </span>
                <span className="chev"><IconChevron /></span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="section-head">
        <h2 className="title1">{ar ? 'المواد' : 'Subjects'}</h2>
        <span className="footnote">{subjects.length} {ar ? 'مواد' : 'subjects'}</span>
      </div>

      <div className="grid">
        {subjects.map((s, i) => {
          const SubjectIcon = SUBJECT_ICONS[s.id] ?? IconBook;
          return (
            <motion.article key={s.id} className="subject-card rise"
              style={{ ['--subj' as any]: s.color, ['--subj2' as any]: s.color2, animationDelay: `${i * 60}ms` }}
              whileHover={reduce ? undefined : { y: -4 }}
              whileTap={reduce ? undefined : { scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}>
              <div className="subject-top">
                <span className="icon-tile" aria-hidden><SubjectIcon size={29} /></span>
                <div>
                  <span className="code-pill ltr">{s.code}</span>
                  <h3 className="subject-name">
                    <Link href={`/subjects/${s.id}`} aria-label={`${s.code} ${ar ? s.titleAr : s.titleEn}`}>
                      {ar ? s.titleAr : s.titleEn}
                    </Link>
                  </h3>
                  <div className="subject-en">{ar ? s.titleEn : s.titleAr}</div>
                </div>
              </div>
              <div className="subject-stats">
                <span className="chip"><IconCap size={15} />{s.lectures} {ar ? 'محاضرة' : 'lectures'}</span>
                {s.labs > 0 && <span className="chip lab"><IconFlask size={15} />{s.labs} {ar ? 'لاب' : 'labs'}</span>}
                <span className="chip"><IconPlay size={15} />{s.videos} {ar ? 'فيديو' : 'videos'}</span>
                <span className="chip"><IconStar size={15} />{s.important} {ar ? 'سؤال مهم' : 'important'}</span>
              </div>
              <div className="subject-actions">
                <Link className="act-main" href={`/subjects/${s.id}`}>
                  <IconPlay size={16} />{ar ? 'الدروس والفيديوهات' : 'Lessons & videos'}
                </Link>
                <a className="act-soft" href={`pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">
                  <IconDoc size={16} />{ar ? 'PDF المادة' : 'Subject PDF'}
                </a>
                <Link className="act-soft" href={`/exams/${s.id}`}>
                  <IconPencil size={16} />{ar ? 'اختبار المادة' : 'Subject test'}
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>
    </main>
  );
}
