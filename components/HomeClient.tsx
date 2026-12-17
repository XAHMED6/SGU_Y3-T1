'use client';
/* Home = the reference exactly, including its scroll animation:
   scattered papers hero -> papers fly away -> blank saturated covers
   zoomed large -> covers settle into the row, titles/motifs fade in.
   Progressive enhancement: without JS (or with reduced motion) the hero
   and books render as two normal full screens, content always visible. */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  motion, useScroll, useSpring, useTransform, useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { useSettings } from './Providers';
import Motif from './Motif';

type Summary = { id: string; titleAr: string; titleEn: string; color: string };
type PaperDef = { l?: string; r?: string; t?: string; b?: string; rot: number; d: number; shade?: boolean; w: number };

/* Dense sheets edge-to-edge at angles (frame-003), clearing at the center. */
const PAPERS: PaperDef[] = [
  { l: '-6%', t: '-10%', rot: -22, d: 0, w: 320 }, { l: '10%', t: '-14%', rot: 16, d: 70, shade: true, w: 280 },
  { l: '27%', t: '-12%', rot: -10, d: 130, w: 300 }, { r: '26%', t: '-13%', rot: 20, d: 50, w: 290 },
  { r: '9%', t: '-11%', rot: -16, d: 100, shade: true, w: 310 }, { r: '-6%', t: '-7%', rot: 26, d: 20, w: 330 },
  { l: '-8%', t: '18%', rot: 13, d: 160, shade: true, w: 300 }, { r: '-8%', t: '16%', rot: -15, d: 120, w: 310 },
  { l: '-5%', t: '46%', rot: -28, d: 200, w: 270 }, { r: '-5%', t: '44%', rot: 23, d: 220, shade: true, w: 270 },
  { l: '-4%', b: '-9%', rot: 19, d: 80, w: 320 }, { l: '13%', b: '-15%', rot: -13, d: 180, shade: true, w: 290 },
  { l: '32%', b: '-24%', rot: 9, d: 140, w: 300 }, { r: '31%', b: '-23%', rot: -19, d: 90, w: 300 },
  { r: '12%', b: '-14%', rot: 15, d: 200, shade: true, w: 290 }, { r: '-4%', b: '-8%', rot: -25, d: 60, w: 320 },
  { l: '4%', t: '30%', rot: 32, d: 240, w: 220 }, { r: '3%', t: '30%', rot: -31, d: 260, shade: true, w: 220 },
  { l: '18%', t: '2%', rot: -34, d: 110, w: 230 }, { r: '17%', t: '3%', rot: 30, d: 150, w: 230 },
];

/* Each sheet flies outward from the center, like «كل ورقة بترجع مكانها». */
function Paper({ p, i, progress, anim }: { p: PaperDef; i: number; progress: MotionValue<number>; anim: boolean }) {
  const dx = p.l !== undefined ? -1 : 1;
  const dy = p.t !== undefined ? -1 : 1;
  const start = 0.02 + (i % 6) * 0.025;
  const x = useTransform(progress, [start, 0.42], [0, dx * (340 + (i % 5) * 70)]);
  const y = useTransform(progress, [start, 0.42], [0, dy * (260 + (i % 4) * 60)]);
  const rotate = useTransform(progress, [start, 0.42], [p.rot, p.rot + dx * 38]);
  const opacity = useTransform(progress, [start + 0.14, 0.44], [1, 0]);
  return (
    <motion.span
      className={`paper${p.shade ? ' shade' : ''}`}
      style={{
        left: p.l, right: p.r, top: p.t, bottom: p.b, width: `min(${p.w}px,38vw)`,
        ['--r' as any]: `${p.rot}deg`, ['--d' as any]: `${p.d}ms`,
        ...(anim ? { x, y, rotate, opacity } : {}),
      }}
    />
  );
}

export default function HomeClient({ subjects }: { subjects: Summary[] }) {
  const { lang } = useSettings();
  const ar = lang === 'ar';
  const router = useRouter();
  const reduce = useReducedMotion();
  const [anim, setAnim] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const booksRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!reduce) setAnim(true); }, [reduce]);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 30, mass: 0.45 });

  /* Phase 1: headline dissolves as papers fly. */
  const heroOpacity = useTransform(progress, [0.04, 0.3], [1, 0]);
  const heroY = useTransform(progress, [0.04, 0.34], [0, -70]);
  const heroScale = useTransform(progress, [0.04, 0.34], [1, 0.94]);
  const veilOpacity = useTransform(progress, [0.05, 0.4], [1, 0]);
  const heroLayerOpacity = useTransform(progress, [0.34, 0.52], [1, 0]);
  const heroPE = useTransform(progress, (v) => (v > 0.18 ? 'none' : 'auto')) as MotionValue<'none' | 'auto'>;

  /* Phase 2: blank covers, zoomed large, fill the screen (frame-006). */
  const booksOpacity = useTransform(progress, [0.24, 0.44], [0, 1]);
  const booksScale = useTransform(progress, [0.3, 0.82], [2.05, 1]);
  const booksY = useTransform(progress, [0.3, 0.82], [90, 0]);

  /* Phase 3: heading + cover text/motifs fade in last (frame-008/010). */
  const headOpacity = useTransform(progress, [0.66, 0.88], [0, 1]);
  const headY = useTransform(progress, [0.66, 0.88], [26, 0]);
  const innerOpacity = useTransform(progress, [0.7, 0.93], [0, 1]);
  const innerY = useTransform(progress, [0.7, 0.93], [14, 0]);

  const goToBooks = (e: React.MouseEvent) => {
    const stage = stageRef.current;
    if (!anim || !stage) return; // plain anchor jump otherwise
    e.preventDefault();
    const end = stage.offsetTop + stage.offsetHeight - window.innerHeight;
    const from = window.scrollY;
    const t0 = performance.now();
    const dur = 1700;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo(0, from + (end - from) * ease);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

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
    <main>
      <div ref={stageRef} className={`home-stage${anim ? ' anim-on' : ''}`}>
        <div className="home-sticky">
          {/* Books layer (revealed by the scroll transformation) */}
          <motion.section
            className="books-section" id="subjects"
            aria-label={ar ? 'المواد' : 'Subjects'}
            style={anim ? { opacity: booksOpacity } : undefined}
          >
            <motion.h2 className="books-head" style={anim ? { opacity: headOpacity, y: headY } : undefined}>
              {ar ? 'تبدأ بإيه النهارده؟' : 'What will you start with today?'}
            </motion.h2>
            <motion.div
              ref={booksRef} className="books"
              style={anim ? { scale: booksScale, y: booksY } : undefined}
              onMouseMove={onBooksMove} onMouseLeave={onBooksLeave}
            >
              {subjects.map((s) => (
                <Link
                  key={s.id} href={`/subjects/${s.id}`}
                  className={`book${opening === s.id ? ' opening' : ''}`}
                  style={{ ['--subj' as any]: s.color }}
                  aria-label={ar ? s.titleAr : s.titleEn}
                  onClick={(e) => openBook(e, s.id)}
                >
                  <span className="book-pages" aria-hidden />
                  <span className="book-cover">
                    <motion.span
                      className="book-inner"
                      style={anim ? { opacity: innerOpacity, y: innerY } : undefined}
                    >
                      <span className="book-name">{ar ? s.titleAr : s.titleEn}</span>
                      <span className="book-motif" aria-hidden><Motif id={s.id} /></span>
                      <span className="book-foot">{ar ? 'الفيديو جاهز' : 'Video ready'}</span>
                    </motion.span>
                  </span>
                </Link>
              ))}
            </motion.div>
          </motion.section>

          {/* Hero layer */}
          <motion.header className="hero" style={anim ? { pointerEvents: heroPE, opacity: heroLayerOpacity } : undefined}>
            <div className="hero-papers" aria-hidden>
              {PAPERS.map((p, i) => (
                <Paper key={i} p={p} i={i} progress={progress} anim={anim} />
              ))}
            </div>
            <motion.div className="hero-veil" aria-hidden style={anim ? { opacity: veilOpacity } : undefined} />
            <motion.div
              className="hero-inner"
              style={anim ? { opacity: heroOpacity, y: heroY, scale: heroScale } : undefined}
            >
              <h1 className="hero-title">{ar ? 'شرح منهج الجامعة' : 'The University Curriculum, Explained'}</h1>
              <p className="hero-days">{ar ? 'في 7 أيام' : 'in 7 days'}</p>
              <p className="hero-sub">{ar
                ? 'الملازم كلها بقت ست كتب، لكل كتاب فيديو وملخص وامتحان'
                : 'All the handouts became six books — every book has a video, a summary and an exam'}</p>
              <div className="hero-cta">
                <a className="btn-cta" href="#subjects" onClick={goToBooks}>
                  {ar ? 'افتح المواد' : 'Open the subjects'}
                </a>
              </div>
            </motion.div>
          </motion.header>
        </div>
      </div>
    </main>
  );
}
