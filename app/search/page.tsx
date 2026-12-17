'use client';
/* ابحث في المنهج — instant Arabic-aware search across subjects, lessons,
   explanation sections and important questions. Index is fetched lazily
   from the static /search-index.json generated at build time. */
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconSearch } from '@/components/Icons';
import { normalizeSearch, searchTokens } from '@/lib/search-text';
import { arNum } from '@/lib/arnum';
import type { SearchEntry } from '../search-index.json/route';

interface Indexed extends SearchEntry { nTitle: string; nText: string; nLesson: string; score: number }

const TYPE_LABEL: Record<SearchEntry['t'], string> = {
  subject: 'مادة', lesson: 'محاضرة', section: 'قسم شرح', question: 'سؤال مهم',
};

function hrefOf(e: SearchEntry): string {
  if (e.t === 'subject') return `/subjects/${e.s}`;
  const base = `/subjects/${e.s}/lessons/${e.l}`;
  if (e.t === 'section') return `${base}#sec-${e.sec}`;
  if (e.t === 'question') return `${base}#q-${e.q}`;
  return base;
}

/** Snippet around the first matching token (original, un-normalized text). */
function snippet(e: Indexed, tokens: string[]): string {
  const src = e.t === 'question' ? e.text : e.text;
  if (!src) return '';
  const nSrc = normalizeSearch(src);
  let at = -1;
  for (const tok of tokens) { const i = nSrc.indexOf(tok); if (i >= 0 && (at < 0 || i < at)) at = i; }
  if (at < 0) return src.slice(0, 150).trim() + (src.length > 150 ? '…' : '');
  // Normalized and original lengths differ only by stripped marks; the
  // window below is generous enough to land on the match in practice.
  const start = Math.max(0, at - 55);
  const out = src.slice(start, start + 175).trim();
  return (start > 0 ? '…' : '') + out + (start + 175 < src.length ? '…' : '');
}

export default function SearchPage() {
  const [entries, setEntries] = useState<Indexed[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const prefix = window.location.pathname.replace(/\/search\/?$/, '');
    fetch(`${prefix}/search-index.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { entries: SearchEntry[] }) => {
        setEntries(data.entries.map((e) => ({
          ...e, score: 0,
          nTitle: normalizeSearch(e.title),
          nText: normalizeSearch(e.text),
          nLesson: normalizeSearch(`${e.st} ${e.lt}`),
        })));
      })
      .catch(() => setFailed(true));
    inputRef.current?.focus();
  }, []);

  const tokens = useMemo(() => searchTokens(query), [query]);
  const results = useMemo(() => {
    if (!entries || !tokens.length) return [];
    const out: Indexed[] = [];
    for (const e of entries) {
      let score = 0; let ok = true;
      for (const tok of tokens) {
        if (e.nTitle.includes(tok)) score += e.t === 'section' || e.t === 'lesson' ? 30 : 22;
        else if (e.nLesson.includes(tok)) score += 10;
        else if (e.nText.includes(tok)) score += 4;
        else { ok = false; break; }
      }
      if (ok) out.push({ ...e, score });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 60);
  }, [entries, tokens]);

  return (
    <main className="page-narrow subject-top" style={{ ['--subj' as any]: '#f2b63c' }}>
      <Link href="/#subjects" className="back-corner">كل المواد</Link>
      <header className="subject-head">
        <h1 className="subject-title" style={{ color: 'var(--text)' }}>ابحث في المنهج</h1>
        <p className="subject-sub">اكتب أي كلمة، عربي أو English، وهنوصّلك للمحاضرة والقسم اللي فيه على طول.</p>
      </header>

      <label className="search-box">
        <IconSearch size={20} />
        <input ref={inputRef} type="search" value={query} enterKeyHint="search"
          placeholder="مثال: الذاكرة الافتراضية، أو virtual memory…"
          aria-label="ابحث في المنهج" onChange={(e) => setQuery(e.target.value)} />
        {query && (
          <button type="button" className="search-clear" aria-label="امسح البحث"
            onClick={() => { setQuery(''); inputRef.current?.focus(); }}>✕</button>
        )}
      </label>

      {failed && (
        <div className="callout" role="alert">مش عارفين نحمّل فهرس البحث دلوقتي. جرّب تعمل تحديث للصفحة.</div>
      )}
      {!entries && !failed && <p className="secondary" style={{ marginTop: 22 }}>بنجهّز فهرس المنهج…</p>}

      {entries && !tokens.length && (
        <div className="empty-state">
          <p><strong>بتدوّر على إيه؟</strong></p>
          <p>البحث بيعدّي على المواد الستة: المحاضرات، أقسام الشرح، والأسئلة المهمة.
            ومش لازم تكتب الهمزة أو التاء المربوطة صح، هنفهمك.</p>
        </div>
      )}
      {entries && tokens.length > 0 && results.length === 0 && (
        <div className="empty-state">
          <p><strong>مفيش نتيجة لـ«{query.trim()}»</strong></p>
          <p>جرّب كلمة أقصر أو المصطلح بالإنجليزي زي ما هو في المحاضرة.</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <p className="progress-note" style={{ marginTop: 22 }}>
            لقينا <b>{arNum(results.length)}</b> نتيجة{results.length === 60 ? ' (أقرب ٦٠)' : ''}
          </p>
          <div>
            {results.map((e, i) => (
              <Link key={`${e.s}-${e.l}-${e.t}-${e.sec}-${e.q}`} className="plain-row search-row"
                style={{ ['--subj' as any]: e.c, ['--i' as any]: Math.min(i, 12) }} href={hrefOf(e)}>
                <span className="row-main">
                  <span className="row-name">{e.title}</span>
                  {snippet(e, tokens) && <span className="row-sub search-snippet">{snippet(e, tokens)}</span>}
                </span>
                <span className="row-meta">
                  <span className="type-chip">{TYPE_LABEL[e.t]}</span>
                  {e.st}{e.t !== 'subject' && e.t !== 'lesson' ? ` · ${e.lt}` : ''}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
