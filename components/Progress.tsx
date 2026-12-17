'use client';
/* Shared lesson progress: localStorage `manhaj-done` = JSON array of
   "subjectId/index" keys. A module-level store + custom event keeps every
   mounted hook (home book covers, subject page, lesson button) in sync,
   and the `storage` event syncs across tabs. */
import { useCallback, useEffect, useState } from 'react';
import { useSettings } from './Providers';
import { IconCheck } from './Icons';

const KEY = 'manhaj-done';
const EVENT = 'manhaj-done-change';

let cache: Set<string> | null = null;
const listeners = new Set<() => void>();

function read(): Set<string> {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    cache = new Set(Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []);
  } catch {
    cache = new Set();
  }
  return cache;
}

function write(next: Set<string>) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify([...next])); } catch { /* private mode */ }
  listeners.forEach((fn) => fn());
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useDone() {
  const [, force] = useState(0);
  useEffect(() => {
    const bump = () => force((n) => n + 1);
    listeners.add(bump);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) { cache = null; bump(); }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(EVENT, bump);
    bump(); // hydrate from localStorage after mount (SSR renders empty)
    return () => {
      listeners.delete(bump);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(EVENT, bump);
    };
  }, []);

  const done = typeof window === 'undefined' ? new Set<string>() : read();
  const toggle = useCallback((key: string) => {
    const next = new Set(read());
    if (next.has(key)) next.delete(key); else next.add(key);
    write(next);
  }, []);
  const isDone = useCallback((key: string) => read().has(key), []);
  return { done, toggle, isDone };
}

export const doneKey = (subjectId: string, index: number) => `${subjectId}/${index}`;

export function subjectPercent(done: Set<string>, subjectId: string, total: number) {
  if (!total) return 0;
  let n = 0;
  done.forEach((k) => { if (k.startsWith(subjectId + '/')) n += 1; });
  return Math.min(100, Math.round((n / total) * 100));
}

/** «أنجزت ٪» bar for a subject. `onBook` = white-on-color variant for covers. */
export function SubjectProgress({ subjectId, total, onBook = false }:
  { subjectId: string; total: number; onBook?: boolean }) {
  const { done } = useDone();
  const { lang } = useSettings();
  const pct = subjectPercent(done, subjectId, total);
  const label = lang === 'ar' ? `أنجزت ${pct}٪ من المادة` : `${pct}% of this subject done`;
  return (
    <span className={onBook ? 'book-progress' : 'subject-progress'} role="img" aria-label={label}>
      <span className="progress" aria-hidden><i style={{ width: pct + '%' }} /></span>
      <span className="pct" aria-hidden>{pct}٪</span>
    </span>
  );
}

export function MarkDoneButton({ subjectId, index }: { subjectId: string; index: number }) {
  const { done, toggle } = useDone();
  const { lang } = useSettings();
  const ar = lang === 'ar';
  const key = doneKey(subjectId, index);
  const is = done.has(key);
  return (
    <button type="button" className={`mark-done${is ? ' is-done' : ''}`}
      aria-pressed={is} onClick={() => toggle(key)}>
      <IconCheck size={19} filled={is} />
      {is ? (ar ? 'خلصت الدرس ده ✓' : 'Lesson done ✓')
          : (ar ? 'علّم إني خلصت الدرس' : 'Mark lesson as done')}
    </button>
  );
}
