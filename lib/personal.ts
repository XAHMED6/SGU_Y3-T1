'use client';
/* Personal data: favorites (المفضلة) + notes (الملاحظات), localStorage only.
   Same store pattern as Progress.tsx: module cache + listeners + custom
   event + `storage` event, so every mounted hook stays in sync and tabs
   sync with each other. Items carry their own titles/colors so the
   favorites/notes pages render from storage alone (no content bundle). */
import { useCallback, useEffect, useState } from 'react';

export interface FavItem {
  key: string;               // "cs301/0" lesson · "cs301/0/s3" section
  subjectId: string;
  subjectTitle: string;
  color: string;
  lessonIndex: number;
  lessonTitle: string;
  sectionIndex: number | null;
  sectionTitle: string | null;
  addedAt: number;
}
export interface NoteItem {
  key: string;               // same key scheme as favorites
  subjectId: string;
  subjectTitle: string;
  color: string;
  lessonIndex: number;
  lessonTitle: string;
  sectionIndex: number | null;
  sectionTitle: string | null;
  text: string;
  updatedAt: number;
}

export const lessonKey = (subjectId: string, index: number) => `${subjectId}/${index}`;
export const sectionKey = (subjectId: string, index: number, section: number) =>
  `${subjectId}/${index}/s${section}`;
export const favHref = (f: Pick<FavItem, 'subjectId' | 'lessonIndex' | 'sectionIndex'>) =>
  `/subjects/${f.subjectId}/lessons/${f.lessonIndex}` +
  (f.sectionIndex != null ? `#sec-${f.sectionIndex}` : '');

function makeStore<T>(storageKey: string, eventName: string, empty: () => T, parse: (raw: string | null) => T) {
  let cache: T | null = null;
  const listeners = new Set<() => void>();
  const read = (): T => {
    if (cache) return cache;
    try { cache = parse(localStorage.getItem(storageKey)); }
    catch { cache = empty(); }
    return cache;
  };
  const write = (next: T) => {
    cache = next;
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* private mode */ }
    listeners.forEach((fn) => fn());
    window.dispatchEvent(new CustomEvent(eventName));
  };
  const useStore = () => {
    const [, force] = useState(0);
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
      const bump = () => force((n) => n + 1);
      listeners.add(bump);
      const onStorage = (e: StorageEvent) => {
        if (e.key === storageKey) { cache = null; bump(); }
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener(eventName, bump);
      setMounted(true); // hydrate after mount: first client render = SSR (empty), no hydration mismatch
      bump();
      return () => {
        listeners.delete(bump);
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(eventName, bump);
      };
    }, []);
    return mounted ? read() : empty();
  };
  return { read, write, useStore };
}

/* ---------------- favorites ---------------- */
const favStore = makeStore<FavItem[]>(
  'manhaj-favorites', 'manhaj-favorites-change', () => [],
  (raw) => {
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => x && typeof x.key === 'string') : [];
  },
);

export function useFavorites() {
  const favorites = favStore.useStore();
  const toggle = useCallback((item: Omit<FavItem, 'addedAt'>) => {
    const cur = favStore.read();
    favStore.write(cur.some((f) => f.key === item.key)
      ? cur.filter((f) => f.key !== item.key)
      : [{ ...item, addedAt: Date.now() }, ...cur]);
  }, []);
  const remove = useCallback((key: string) => {
    favStore.write(favStore.read().filter((f) => f.key !== key));
  }, []);
  const isFav = useCallback((key: string) => favStore.read().some((f) => f.key === key), []);
  return { favorites, toggle, remove, isFav };
}

/* ---------------- notes ---------------- */
const noteStore = makeStore<Record<string, NoteItem>>(
  'manhaj-notes', 'manhaj-notes-change', () => ({}),
  (raw) => {
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
  },
);

export function useNotes() {
  const notes = noteStore.useStore();
  const save = useCallback((item: Omit<NoteItem, 'updatedAt'>) => {
    const cur = { ...noteStore.read() };
    if (item.text.trim()) cur[item.key] = { ...item, updatedAt: Date.now() };
    else delete cur[item.key];
    noteStore.write(cur);
  }, []);
  const remove = useCallback((key: string) => {
    const cur = { ...noteStore.read() };
    delete cur[key];
    noteStore.write(cur);
  }, []);
  const get = useCallback((key: string) => noteStore.read()[key] ?? null, []);
  return { notes, save, remove, get };
}
