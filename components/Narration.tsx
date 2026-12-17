'use client';
// «اسمع الشرح» — karaoke narration for a lesson, like watching a video:
// the current sentence/word lights up, the page auto-scrolls to keep the
// current line in view, and the section + its diagram highlight in sync.
//
// Two engines:
//  1. Recorded audio (preferred): if public/audio/manifest.json exists and
//     has an entry for the section, play the bundled MP3 (the approved
//     Egyptian female voice) and highlight sentences proportionally by
//     sentence length across the audio duration.
//  2. Device TTS fallback: Egyptian-dialect spoken script via
//     speechSynthesis, preferring a female Arabic voice (ar-EG first), with
//     a clear Arabic notice + install guidance when no Arabic voice exists.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Diagram from './Diagram';
import { FavoriteButton, SectionNote } from './Personal';
import { IconFlask, IconNext, IconPause, IconPlay, IconPrev, IconSparkles, IconStop } from './Icons';
import { flattenSections, type NarrSection } from '@/lib/narration';
import type { LabGuide } from '@/lib/types';

interface ManifestEntry { src: string; duration?: number }
interface Manifest { version: number; sections: Record<string, ManifestEntry> }
type Status = 'idle' | 'playing' | 'paused';

const FEMALE = /salma|hoda|amira|laila|layla|noura|amina|maryam|mariam|fatima|zainab|yasmin|yasmine|dina|rania|sara|sarah|hana|mona|dalia|reem|farah|zariyah|aisha|khadija|noor|lama|hala|samira|wafa|female|woman/i;
const MALE = /shakir|hamed|maged|tarik|tariq|naayf|nayef|omar|ahmed|mohamed|mohammed|khaled|youssef|yusuf|karim|hassan|ali|ibrahim|male|man\b/i;
function voiceScore(v: SpeechSynthesisVoice): number {
  let s = 0; const n = (v.name || '').toLowerCase();
  if (FEMALE.test(v.name)) s += 90; if (MALE.test(v.name)) s -= 90;
  if (/^ar[-_]eg/i.test(v.lang)) s += 50; else if (/^ar[-_]sa/i.test(v.lang)) s += 16; else if (/^ar/i.test(v.lang)) s += 8;
  if (/natural|neural|premium|enhanced|wavenet|studio/.test(n)) s += 55;
  if (/google/.test(n)) s += 42; if (/microsoft/.test(n)) s += 34; if (/apple|siri/.test(n)) s += 30;
  if (v.localService === false) s += 10; if (v.default) s += 4;
  return s;
}
const stripMd = (t: string) => t.replace(/\*\*/g, '').replace(/`/g, '');

export default function Narration({ subjectId, subjectTitle, lessonTitle, lectureIndex, color, sections, lab }: {
  subjectId: string; subjectTitle: string; lessonTitle: string;
  lectureIndex: number; color: string; sections: NarrSection[];
  lab?: LabGuide | null;
}) {
  const flat = useMemo(() => flattenSections(sections), [sections]);
  const sectionStarts = useMemo(() => {
    const starts: number[] = []; let acc = 0;
    sections.forEach((sec) => {
      starts.push(acc);
      acc += 1 + sec.paragraphs.reduce((n, p) => n + p.sentences.length, 0) + (sec.enrichment?.length ?? 0);
    });
    return starts;
  }, [sections]);
  // Sentence weights per section (spoken length) for recorded-audio sync.
  const weights = useMemo(() => sections.map((sec) => {
    const all = [sec.titleSentence, ...sec.paragraphs.flatMap((p) => p.sentences), ...(sec.enrichment ?? [])];
    return all.map((sn) => Math.max(8, sn.spoken.length));
  }), [sections]);

  const [status, setStatus] = useState<Status>('idle');
  const [current, setCurrent] = useState(-1); // global sentence index
  const [wordIdx, setWordIdx] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>('');
  const [notice, setNotice] = useState<string>('');
  const [autoScroll, setAutoScroll] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const statusRef = useRef<Status>('idle');
  const currentRef = useRef(-1);
  const speedRef = useRef(1);
  const tokenRef = useRef(0); // guards stale TTS onend callbacks
  const audioSectionRef = useRef(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  statusRef.current = status; currentRef.current = current; speedRef.current = speed;

  const recordedFor = useCallback((section: number): ManifestEntry | null =>
    manifest?.sections?.[`${subjectId}/${lectureIndex}/${section}`] ?? null,
  [manifest, subjectId, lectureIndex]);
  const lectureHasRecorded = useMemo(
    () => sections.some((_, i) => recordedFor(i)), [sections, recordedFor]);

  /* ---- manifest + voices discovery ---- */
  useEffect(() => {
    const prefix = window.location.pathname.split('/subjects/')[0] || '';
    fetch(`${prefix}/audio/manifest.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => { if (m && m.sections) setManifest(m as Manifest); })
      .catch(() => { /* no recorded audio yet: TTS fallback */ });
  }, []);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      const ar = window.speechSynthesis.getVoices()
        .filter((v) => /^ar([_-]|$)/i.test(v.lang || ''))
        .sort((a, b) => voiceScore(b) - voiceScore(a));
      setVoices(ar);
      const saved = localStorage.getItem('manhaj-voice');
      if (saved && ar.some((v) => v.voiceURI === saved)) setVoiceURI(saved);
      else if (ar.length) setVoiceURI(ar[0].voiceURI);
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);
  useEffect(() => () => { // cleanup on unmount
    tokenRef.current++;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    audioRef.current?.pause();
  }, []);

  /* ---- auto-scroll current sentence into view ---- */
  useEffect(() => {
    if (current < 0 || status !== 'playing' || !autoScroll) return;
    rootRef.current?.querySelector(`[data-sent="${current}"]`)
      ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [current, status, autoScroll]);
  useEffect(() => { // user scroll pauses auto-scroll until they ask to return
    if (status !== 'playing') return;
    const off = () => setAutoScroll(false);
    window.addEventListener('wheel', off, { passive: true });
    window.addEventListener('touchmove', off, { passive: true });
    return () => { window.removeEventListener('wheel', off); window.removeEventListener('touchmove', off); };
  }, [status]);

  const setCur = (g: number) => { setCurrent(g); setWordIdx(-1); };

  /* ---- recorded-audio engine ---- */
  const playRecorded = useCallback((section: number, sentenceInSection: number) => {
    const entry = recordedFor(section);
    const audio = audioRef.current;
    if (!entry || !audio) return false;
    const prefix = window.location.pathname.split('/subjects/')[0] || '';
    const src = entry.src.startsWith('http') || entry.src.startsWith('/')
      ? entry.src : `${prefix}/${entry.src.replace(/^\.\//, '')}`;
    const seekAndPlay = () => {
      const w = weights[section]; const total = w.reduce((a, b) => a + b, 0);
      const before = w.slice(0, sentenceInSection).reduce((a, b) => a + b, 0);
      const dur = audio.duration && Number.isFinite(audio.duration) ? audio.duration : (entry.duration ?? 0);
      if (dur > 0) audio.currentTime = (before / total) * dur;
      audio.playbackRate = speedRef.current;
      void audio.play().catch(() => setNotice('تعذّر تشغيل ملف الصوت المسجل لهذا القسم.'));
    };
    if (audioSectionRef.current !== section || !audio.src.endsWith(entry.src.split('/').pop() || '')) {
      audioSectionRef.current = section;
      audio.src = src;
      audio.onloadedmetadata = seekAndPlay;
      audio.load();
    } else seekAndPlay();
    return true;
  }, [recordedFor, weights]);

  const onAudioTime = () => {
    const audio = audioRef.current; if (!audio || statusRef.current !== 'playing') return;
    const section = audioSectionRef.current; if (section < 0) return;
    const dur = audio.duration && Number.isFinite(audio.duration) ? audio.duration : 0;
    if (!dur) return;
    const w = weights[section]; const total = w.reduce((a, b) => a + b, 0);
    let acc = 0, idx = w.length - 1;
    for (let i = 0; i < w.length; i++) {
      const end = ((acc + w[i]) / total) * dur;
      if (audio.currentTime < end) { idx = i; break; }
      acc += w[i];
    }
    const g = sectionStarts[section] + idx;
    if (g !== currentRef.current) setCur(g);
  };

  /* ---- device-TTS engine ---- */
  const speakSentence = useCallback((g: number) => {
    const sn = flat[g]; if (!sn) return;
    const token = ++tokenRef.current;
    const u = new SpeechSynthesisUtterance(sn.spoken);
    u.lang = 'ar-EG'; u.rate = speedRef.current;
    const voice = voices.find((v) => v.voiceURI === voiceURI) || voices[0];
    if (voice) u.voice = voice;
    u.onboundary = (e) => {
      if (token !== tokenRef.current || typeof e.charIndex !== 'number') return;
      const words = stripMd(sn.display).split(/\s+/).filter(Boolean);
      const frac = sn.spoken.length ? e.charIndex / sn.spoken.length : 0;
      setWordIdx(Math.min(words.length - 1, Math.floor(frac * words.length)));
    };
    u.onend = () => {
      if (token !== tokenRef.current || statusRef.current !== 'playing') return;
      advance(g + 1);
    };
    u.onerror = () => {
      if (token !== tokenRef.current || statusRef.current !== 'playing') return;
      advance(g + 1);
    };
    window.speechSynthesis.speak(u);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, voices, voiceURI]);

  const advance = useCallback((g: number) => {
    if (g >= flat.length) { setStatus('idle'); setCur(-1); audioSectionRef.current = -1; return; }
    const sn = flat[g];
    setCur(g);
    if (recordedFor(sn.section)) { playRecorded(sn.section, sn.indexInSection); return; }
    speakSentence(g);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, recordedFor, playRecorded, speakSentence]);

  const onAudioEnded = () => {
    if (statusRef.current !== 'playing') return;
    const nextSection = audioSectionRef.current + 1;
    if (nextSection >= sections.length) { setStatus('idle'); setCur(-1); audioSectionRef.current = -1; return; }
    advance(sectionStarts[nextSection]);
  };

  /* ---- controls ---- */
  const noVoiceNotice = 'مش لاقيين صوت عربي على الجهاز ده، فالشرح الصوتي مش هيشتغل بصوت الجهاز. '
    + 'الحل: الإعدادات ← تحويل النص إلى كلام ← اختار محرك Google ← تثبيت بيانات الصوت ← نزّل العربية، '
    + 'وبعدين ارجع هنا واعمل تحديث للصفحة. أو استنى نسخة الصوت المسجل بصوت البنت المصرية اللي هتتضمّن في الملفات.';
  const play = (from?: number) => {
    const g = from ?? (current >= 0 ? current : 0);
    const sn = flat[g]; if (!sn) return;
    if (!recordedFor(sn.section) && !voices.length) { setNotice(noVoiceNotice); return; }
    setNotice(''); setAutoScroll(true); setStatus('playing'); statusRef.current = 'playing';
    tokenRef.current++;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    audioRef.current?.pause();
    setCur(g);
    if (recordedFor(sn.section)) playRecorded(sn.section, sn.indexInSection);
    else speakSentence(g);
  };
  const pause = () => {
    setStatus('paused'); statusRef.current = 'paused';
    audioRef.current?.pause();
    if ('speechSynthesis' in window) window.speechSynthesis.pause();
  };
  const resume = () => {
    if (!recordedFor(flat[current]?.section ?? -1) && !voices.length) { setNotice(noVoiceNotice); return; }
    setStatus('playing'); statusRef.current = 'playing'; setAutoScroll(true);
    const audio = audioRef.current;
    if (audio && audioSectionRef.current === flat[current]?.section && audio.src) void audio.play().catch(() => {});
    else if ('speechSynthesis' in window && window.speechSynthesis.paused) window.speechSynthesis.resume();
    else play(current >= 0 ? current : 0);
  };
  const stop = () => {
    tokenRef.current++; setStatus('idle'); statusRef.current = 'idle';
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
    audioSectionRef.current = -1; setCur(-1);
  };
  const jumpSection = (dir: 1 | -1) => {
    const curSec = current >= 0 ? flat[current].section : 0;
    const target = Math.min(sections.length - 1, Math.max(0, curSec + dir));
    if (status === 'playing') play(sectionStarts[target]);
    else { setCur(sectionStarts[target]); setAutoScroll(true);
      rootRef.current?.querySelector(`[data-sec="${target}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  };
  const changeSpeed = (v: number) => {
    setSpeed(v); speedRef.current = v;
    if (audioRef.current) audioRef.current.playbackRate = v;
    if (status === 'playing' && current >= 0 && !recordedFor(flat[current].section)) play(current);
  };

  const curSec = current >= 0 ? flat[current].section : -1;
  const progress = flat.length && current >= 0 ? ((current + 1) / flat.length) * 100 : 0;

  const renderSentence = (sn: { display: string }, g: number) => {
    const text = stripMd(sn.display);
    const cls = ['narr-s', g === current ? 'active' : '', current >= 0 && g < current ? 'read' : ''].join(' ');
    if (g === current && wordIdx >= 0) {
      const words = text.split(/(\s+)/);
      let wi = -1;
      return <span key={g} data-sent={g} className={cls} onClick={() => play(g)} title="اسمع من هنا">
        {words.map((w, i) => {
          if (!w.trim()) return w;
          wi++;
          return <span key={i} className={wi === wordIdx ? 'narr-w active' : 'narr-w'}>{w}</span>;
        })}{' '}</span>;
    }
    return <span key={g} data-sent={g} className={cls} onClick={() => play(g)} title="اسمع من هنا">{text}{' '}</span>;
  };

  let gCounter = -1;
  const nextG = () => ++gCounter;

  return (
    <div ref={rootRef} style={{ '--narr-color': color } as React.CSSProperties}>
      <div className="narr-hero">
        <div className="narr-head">
          <div>
          <h2>اسمع الشرح</h2>
          <p className="secondary" style={{ margin: '6px 0 0', lineHeight: 1.7 }}>
            {lectureHasRecorded
              ? 'شرح صوتي مسجل بصوت بنت مصرية، والكلام بيتلون ويتحرك مع الصوت زي الفيديو.'
              : 'شرح صوتي بالعامية المصرية بصوت بنت، والكلام بيتلون ويتحرك مع الصوت زي الفيديو. دوس على أي جملة عشان تسمع من عندها.'}
          </p>
          </div>
        </div>
        <button type="button" className="btn narr-listen" onClick={() => (status === 'playing' ? pause() : status === 'paused' ? resume() : play())}>
          {status === 'playing' ? <><IconPause size={20} />إيقاف مؤقت</> : status === 'paused' ? <><IconPlay size={20} />كمّل الاستماع</> : <><IconPlay size={20} />اسمع الشرح</>}
        </button>
      </div>
      {notice && <div className="callout narr-notice" role="alert">{notice}</div>}

      <article className="explanation">
        <h2>الشرح المفصّل</h2>
        {lab && (
          <div className="callout" style={{ marginBottom: 20 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><IconFlask size={19} />دليل اللاب العملي</strong>
            <p style={{ lineHeight: 1.85 }}><strong>الهدف:</strong> {lab.goal}</p>
            <p style={{ lineHeight: 1.85 }}><strong>الأدوات:</strong> {lab.tools}</p>
            <p style={{ lineHeight: 1.85 }}><strong>الناتج المتوقع:</strong> {lab.output}</p>
          </div>
        )}
        {sections.map((sec, i) => {
          const titleG = nextG();
          const cut = Math.min(sec.diagramAfter, sec.paragraphs.length);
          const para = (p: NarrSection['paragraphs'][number], j: number) => (
            <p key={j} className={p.kind !== 'p' ? `narr-callout narr-${p.kind}` : ''}>
              {p.kind === 'trap' && <strong>فخ امتحان: </strong>}
              {p.kind === 'example' && <strong>مثال: </strong>}
              {p.kind === 'note' && <strong>ملحوظة: </strong>}
              {p.sentences.map((sn) => renderSentence(sn, nextG()))}
            </p>
          );
          return (
            <section key={i} id={`sec-${i}`} data-sec={i} className={i === curSec ? 'narr-sec-active' : ''}>
              <h3 className="sec-head">
                <span>{i + 1}. {renderSentence(sec.titleSentence, titleG)}</span>
                <FavoriteButton meta={{
                  subjectId, subjectTitle, color, lessonIndex: lectureIndex,
                  lessonTitle, sectionIndex: i, sectionTitle: sec.title,
                }} />
              </h3>
              {sec.paragraphs.slice(0, cut).map(para)}
              <Diagram text={`${sec.title} ${sec.paragraphs[0]?.sentences[0]?.display ?? ''}`}
                color={color} caption={`رسم توضيحي: ${sec.title}`} />
              {lab && i === lab.codeAt && (
                <pre dir="ltr" style={{ textAlign: 'left', overflowX: 'auto', background: 'var(--surface-2, rgba(127,127,127,.12))', borderRadius: 12, padding: 16, lineHeight: 1.7, fontSize: '.92rem' }}>
                  <code>{lab.code}</code>
                </pre>
              )}
              {sec.paragraphs.slice(cut).map((p, j) => para(p, cut + j))}
              {sec.table && (
                <div style={{ overflowX: 'auto', margin: '14px 0' }}>
                  <table style={{ borderCollapse: 'collapse', width: '100%', lineHeight: 1.8 }}>
                    <thead><tr>{sec.table.head.map((h, j) => (
                      <th key={j} style={{ border: '1px solid var(--separator, #ccc)', padding: '8px 10px', textAlign: 'start' }}>{stripMd(h)}</th>
                    ))}</tr></thead>
                    <tbody>{sec.table.rows.map((row, r) => (
                      <tr key={r}>{row.map((cell, j) => (
                        <td key={j} style={{ border: '1px solid var(--separator, #ccc)', padding: '8px 10px' }}>{stripMd(cell)}</td>
                      ))}</tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
              {sec.enrichment && (
                <div className="enrich">
                  <span className="en-t"><IconSparkles size={15} />إضافة تثري الشرح · ليست من ملف المحاضرة</span>
                  <p>{sec.enrichment.map((sn) => renderSentence(sn, nextG()))}</p>
                </div>
              )}
              {sec.points.length > 0 && (
                <div className="callout"><strong>النقاط الأساسية</strong>
                  <ul>{sec.points.map((p, j) => <li key={j} style={{ lineHeight: 1.8 }}>{stripMd(p)}</li>)}</ul>
                </div>
              )}
              <SectionNote meta={{
                subjectId, subjectTitle, color, lessonIndex: lectureIndex,
                lessonTitle, sectionIndex: i, sectionTitle: sec.title,
              }} />
            </section>
          );
        })}
      </article>

      {(status !== 'idle' || current >= 0) && (
        <div className="narr-player glass" role="region" aria-label="مشغّل الشرح الصوتي">
          <div className="narr-top">
            <strong className="narr-title">
              {curSec >= 0 ? sections[curSec].title : 'الشرح الصوتي'}
            </strong>
            <span className="footnote">
              {curSec >= 0 && `الجزء ${curSec + 1} من ${sections.length} · جملة ${flat[current].indexInSection + 1}`}
              {lectureHasRecorded && recordedFor(curSec) ? ' · صوت مسجل' : voices.length ? ' · صوت الجهاز' : ''}
            </span>
          </div>
          <div className="progress" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>
          <div className="narr-controls">
            <button type="button" className="btn tinted narr-ic" onClick={() => jumpSection(-1)} aria-label="الجزء اللي فات"><IconPrev size={22} /></button>
            <button type="button" className="btn narr-play"
              onClick={() => (status === 'playing' ? pause() : status === 'paused' ? resume() : play())}
              aria-label={status === 'playing' ? 'إيقاف مؤقت' : 'تشغيل'}>
              {status === 'playing' ? <IconPause size={26} /> : <IconPlay size={26} />}
            </button>
            <button type="button" className="btn tinted narr-ic" onClick={() => jumpSection(1)} aria-label="الجزء اللي جاي"><IconNext size={22} /></button>
            <button type="button" className="btn tinted narr-ic" onClick={stop} aria-label="وقف"><IconStop size={20} /></button>
            <label className="narr-speed">السرعة
              <select value={speed} onChange={(e) => changeSpeed(parseFloat(e.target.value))} aria-label="سرعة الصوت">
                {[0.75, 1, 1.25, 1.5].map((v) => <option key={v} value={v}>{v}×</option>)}
              </select>
            </label>
            {!lectureHasRecorded && voices.length > 0 && (
              <label className="narr-voice">الصوت
                <select value={voiceURI} aria-label="اختيار الصوت"
                  onChange={(e) => { setVoiceURI(e.target.value); localStorage.setItem('manhaj-voice', e.target.value); }}>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang}){FEMALE.test(v.name) ? ' · بنت' : MALE.test(v.name) ? ' · راجل' : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!autoScroll && status === 'playing' && (
              <button type="button" className="btn tinted" onClick={() => {
                setAutoScroll(true);
                rootRef.current?.querySelector(`[data-sent="${current}"]`)
                  ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
              }}>ارجع للشرح</button>
            )}
          </div>
        </div>
      )}
      <audio ref={audioRef} preload="none" onTimeUpdate={onAudioTime} onEnded={onAudioEnded} hidden />
    </div>
  );
}
