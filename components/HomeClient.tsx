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

  const metrics = [
    { Icon: IconCap, num: totals.lectures, label: ar ? 'محاضرة' : 'Lectures', color: '#007aff' },
    { Icon: IconFlask, num: totals.labs, label: ar ? 'لاب عملي' : 'Labs', color: '#30b0c7' },
    { Icon: IconStar, num: totals.important, label: ar ? 'سؤال مهم' : 'Key questions', color: '#ff9500' },
    { Icon: IconPencil, num: totals.questions, label: ar ? 'سؤال اختبار' : 'Test questions', color: '#af52de' },
  ];

  return (
    <main>
      <header className="page-head rise">
        <p className="eyebrow">{ar ? 'شرح المنهج كله، بهدوء ووضوح' : 'The whole curriculum, calmly explained'}</p>
        <h1 className="large-title">{ar ? 'مكتبة المواد' : 'Subject Library'}</h1>
        <p className="sub">{ar
          ? 'ست مواد، كل مادة فيها دروسها وفيديوهاتها وشرحها الصوتي وملف PDF معاد عمله واختبار خاص بيها. المحاضرات لوحدها واللابات لوحدها.'
          : 'Six subjects, each with lessons, videos, spoken explanation, a remade PDF and its own test. Lectures and labs kept apart.'}</p>
        <div className="searchbox">
          <IconSearch size={19} />
          <input type="search" value={q} onChange={e => setQ(e.target.value)}
            aria-label={ar ? 'ابحث عن محاضرة أو لاب' : 'Search lessons'}
            placeholder={ar ? 'ابحث عن محاضرة أو لاب' : 'Search lessons'} />
        </div>
        {results.length > 0 && (
          <div className="list search-results">
            {results.map(l => (
              <Link key={l.subjectId + l.index} className="list-row"
                href={`/subjects/${l.subjectId}/lessons/${l.index}`}>
                <span className="lesson-num" aria-hidden>
                  {l.kind === 'lab' ? <IconFlask size={18} /> : <IconCap size={18} />}
                </span>
                <span className="row-main">
                  <span className="row-title">{ar ? l.titleAr : l.titleEn}</span>
                  <span className="row-sub">{l.code} · {l.kind === 'lab' ? (ar ? 'لاب عملي' : 'Lab') : (ar ? 'محاضرة' : 'Lecture')}</span>
                </span>
                <span className="chev"><IconChevron /></span>
              </Link>
            ))}
          </div>
        )}
      </header>

      <section className="card summary-card rise" aria-label={ar ? 'ملخص المنهج' : 'Curriculum summary'}>
        {metrics.map(({ Icon, num, label, color }) => (
          <div className="metric" key={label}>
            <span className="ic" style={{ color }} aria-hidden><Icon size={22} /></span>
            <span className="num">{num}</span>
            <span className="lbl">{label}</span>
          </div>
        ))}
      </section>

      <div className="list" style={{ marginTop: 20 }}>
        <Link className="list-row" href="/exams">
          <span className="icon-square" style={{ background: '#af52de' }} aria-hidden><IconPencil size={18} /></span>
          <span className="row-main">
            <span className="row-title">{ar ? 'الاختبارات' : 'Tests'}</span>
            <span className="row-sub">{ar ? 'تصحيح فوري وشرح ومراجعة للغلطات' : 'Instant feedback with explanations'}</span>
          </span>
          <span className="row-value">{totals.questions} {ar ? 'سؤال' : 'questions'}</span>
          <span className="chev"><IconChevron /></span>
        </Link>
      </div>

      <div className="section-head" id="subjects" style={{ scrollMarginTop: 76 }}>
        <h2 className="title1">{ar ? 'المواد' : 'Subjects'}</h2>
        <span className="footnote">{subjects.length} {ar ? 'مواد' : 'subjects'}</span>
      </div>

      <div className="grid">
        {subjects.map((s, i) => {
          const SubjectIcon = SUBJECT_ICONS[s.id] ?? IconBook;
          return (
            <motion.article key={s.id} className="subject-card rise"
              style={{ ['--subj' as any]: s.color, ['--subj2' as any]: s.color2, animationDelay: `${i * 55}ms` }}
              whileHover={reduce ? undefined : { y: -3 }}
              whileTap={reduce ? undefined : { scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}>
              <div className="subject-art" aria-hidden>
                <span className="art-code ltr">{s.code}</span>
                {s.labs > 0 && <span className="art-lab">{s.labs} {ar ? 'لاب عملي' : 'labs'}</span>}
                <span className="art-icon"><SubjectIcon size={62} /></span>
              </div>
              <div className="subject-body">
                <h3 className="subject-name">
                  <Link href={`/subjects/${s.id}`} aria-label={`${s.code} ${ar ? s.titleAr : s.titleEn}`}>
                    {ar ? s.titleAr : s.titleEn}
                  </Link>
                </h3>
                <div className="subject-en">{ar ? s.titleEn : s.titleAr}</div>
                <div className="subject-meta">
                  <span><IconCap size={15} />{s.lectures} {ar ? 'محاضرة' : 'lectures'}</span>
                  <span><IconPlay size={15} />{s.videos} {ar ? 'فيديو' : 'videos'}</span>
                  <span><IconStar size={15} />{s.important} {ar ? 'سؤال مهم' : 'key questions'}</span>
                </div>
              </div>
              <div className="subject-actions">
                <Link href={`/subjects/${s.id}`}>
                  <IconPlay size={20} />{ar ? 'الدروس والفيديو' : 'Lessons'}
                </Link>
                <a href={`pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">
                  <IconDoc size={20} />{ar ? 'ملف PDF' : 'PDF'}
                </a>
                <Link href={`/exams/${s.id}`}>
                  <IconPencil size={20} />{ar ? 'اختبار المادة' : 'Test'}
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>
    </main>
  );
}
