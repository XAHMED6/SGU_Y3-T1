'use client';
/* Home = ONE screen (user, 2026-12-17): the scattered-papers background
   framing right/left, headline + gold «في 7 أيام» + subline + small yellow
   button, AND the row of six book covers — all in the same first viewport,
   not a second page after scrolling. Entrance: papers settle, headline
   rises, covers rise staggered with a slight opening cue. Content is in
   the DOM and visible without JS; reduced motion disables the entrance. */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSettings } from './Providers';
import Motif from './Motif';

type Summary = { id: string; titleAr: string; titleEn: string; color: string };
type PaperDef = { l?: string; r?: string; t?: string; b?: string; rot: number; d: number; shade?: boolean; w: number };

/* Sheets framing the right/left edges and top corners (frame-003),
   clearing the center where the headline and books live. */
const PAPERS: PaperDef[] = [
  { l: '-7%', t: '-9%', rot: -22, d: 0, w: 300 }, { l: '9%', t: '-15%', rot: 16, d: 70, shade: true, w: 250 },
  { r: '9%', t: '-14%', rot: -16, d: 100, shade: true, w: 260 }, { r: '-7%', t: '-8%', rot: 26, d: 20, w: 310 },
  { l: '-9%', t: '16%', rot: 13, d: 160, shade: true, w: 280 }, { r: '-9%', t: '15%', rot: -15, d: 120, w: 290 },
  { l: '-7%', t: '42%', rot: -28, d: 200, w: 250 }, { r: '-7%', t: '41%', rot: 23, d: 220, shade: true, w: 250 },
  { l: '-6%', b: '-10%', rot: 19, d: 80, w: 290 }, { r: '-6%', b: '-9%', rot: -25, d: 60, w: 300 },
  { l: '3%', t: '27%', rot: 32, d: 240, w: 200 }, { r: '2%', t: '27%', rot: -31, d: 260, shade: true, w: 200 },
  { l: '16%', t: '-4%', rot: -34, d: 110, w: 210 }, { r: '15%', t: '-3%', rot: 30, d: 150, w: 210 },
  { l: '-3%', b: '16%', rot: -14, d: 180, shade: true, w: 220 }, { r: '-3%', b: '17%', rot: 17, d: 190, w: 220 },
];

export default function HomeClient({ subjects }: { subjects: Summary[] }) {
  const { lang } = useSettings();
  const ar = lang === 'ar';
  const router = useRouter();
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState<string | null>(null);
  const booksRef = useRef<HTMLDivElement>(null);

  /* Proximity: the closer the mouse, the more the book wants to open. */
  const onBooksMove = (e: React.MouseEvent) => {
    const wrap = booksRef.current;
    if (!wrap || !window.matchMedia('(pointer:fine)').matches) return;
    wrap.querySelectorAll<HTMLElement>('.book').forEach((el) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(e.clientX - cx, (e.clientY - cy) * 0.7);
      const open = Math.max(0, 1 - dist / (r.width * 1.9));
      el.style.setProperty('--open', open.toFixed(3));
    });
  };
  const onBooksLeave = () => {
    booksRef.current?.querySelectorAll<HTMLElement>('.book')
      .forEach((el) => el.style.setProperty('--open', '0'));
  };

  const openBook = (e: React.MouseEvent, id: string) => {
    if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpening(id);
    window.setTimeout(() => router.push(`/subjects/${id}`), 340);
  };

  return (
    <main className="home-one">
      <div className="hero-papers" aria-hidden>
        {PAPERS.map((p, i) => (
          <span
            key={i}
            className={`paper${p.shade ? ' shade' : ''}`}
            style={{
              left: p.l, right: p.r, top: p.t, bottom: p.b, width: `min(${p.w}px,34vw)`,
              ['--r' as any]: `${p.rot}deg`, ['--d' as any]: `${p.d}ms`,
              ['--dx' as any]: p.l !== undefined ? -1 : 1,
              ['--dy' as any]: p.t !== undefined ? -1 : 1,
            }}
          />
        ))}
      </div>
      <div className="hero-veil" aria-hidden />

      <header className="home-head">
        <h1 className="hero-title">{ar ? 'شرح منهج الجامعة' : 'The University Curriculum, Explained'}</h1>
        <p className="hero-days">{ar ? 'في 7 أيام' : 'in 7 days'}</p>
        <p className="hero-sub">{ar
          ? 'الملازم كلها بقت ست كتب، لكل كتاب فيديو وملخص وامتحان'
          : 'All the handouts became six books — every book has a video, a summary and an exam'}</p>
        <div className="hero-cta">
          <a className="btn-cta" href="#subjects">{ar ? 'افتح المواد' : 'Open the subjects'}</a>
        </div>
      </header>

      <section className="books-section" id="subjects" aria-label={ar ? 'المواد' : 'Subjects'}>
        <h2 className="books-head">{ar ? 'تبدأ بإيه النهارده؟' : 'What will you start with today?'}</h2>
        <div
          ref={booksRef} className="books"
          onMouseMove={onBooksMove} onMouseLeave={onBooksLeave}
        >
          {subjects.map((s, i) => (
            <Link
              key={s.id} href={`/subjects/${s.id}`}
              className={`book${opening === s.id ? ' opening' : ''}`}
              style={{ ['--subj' as any]: s.color, ['--i' as any]: i }}
              aria-label={ar ? s.titleAr : s.titleEn}
              onClick={(e) => openBook(e, s.id)}
            >
              <span className="book-pages" aria-hidden />
              <span className="book-cover">
                <span className="book-inner">
                  <span className="book-name">{ar ? s.titleAr : s.titleEn}</span>
                  <span className="book-motif" aria-hidden><Motif id={s.id} /></span>
                  <span className="book-foot">{ar ? 'الفيديو جاهز' : 'Video ready'}</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
