'use client';
import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';

type Lang = 'ar' | 'en';
export type ThemePref = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const THEME_BG: Record<ResolvedTheme, string> = { light: '#f7f3ea', dark: '#241a12' };

function resolveTheme(pref: ThemePref): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function paintTheme(pref: ThemePref): ResolvedTheme {
  const resolved = resolveTheme(pref);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePref = pref;
  root.style.colorScheme = resolved;
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((m) => { m.content = THEME_BG[resolved]; });
  return resolved;
}

const Ctx = createContext<{
  lang: Lang; setLang: (l: Lang) => void;
  font: number; setFont: (n: number) => void;
  theme: ThemePref; resolvedTheme: ResolvedTheme;
  setTheme: (t: ThemePref) => void; toggleTheme: () => void;
}>({
  lang: 'ar', setLang: () => {}, font: 1, setFont: () => {},
  theme: 'system', resolvedTheme: 'light', setTheme: () => {}, toggleTheme: () => {},
});
export const useSettings = () => useContext(Ctx);

export default function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar');
  const [font, setFontState] = useState(1);
  const [theme, setThemeState] = useState<ThemePref>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');
  const themeRef = useRef<ThemePref>('system');

  const applyTheme = (pref: ThemePref) => {
    themeRef.current = pref;
    setThemeState(pref);
    setResolvedTheme(paintTheme(pref));
    try { localStorage.setItem('manhaj-theme', pref); } catch { /* private mode */ }
  };

  useEffect(() => {
    const l = localStorage.getItem('manhaj-lang') as Lang | null;
    const f = parseFloat(localStorage.getItem('manhaj-font') || '1');
    if (l) applyLang(l);
    if (f) applyFont(f);
    // The inline script in layout already painted the right theme before first
    // render; here we only sync React state with the saved preference.
    const saved = localStorage.getItem('manhaj-theme');
    const pref: ThemePref = saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    themeRef.current = pref;
    setThemeState(pref);
    setResolvedTheme(paintTheme(pref));
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      if (themeRef.current === 'system') setResolvedTheme(paintTheme('system'));
    };
    mq.addEventListener('change', onSystemChange);
    return () => mq.removeEventListener('change', onSystemChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyLang = (l: Lang) => {
    setLangState(l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('manhaj-lang', l);
  };
  const applyFont = (n: number) => {
    const v = Math.min(1.4, Math.max(.85, n));
    setFontState(v);
    document.documentElement.style.setProperty('--font-scale', String(v));
    localStorage.setItem('manhaj-font', String(v));
  };
  const toggleTheme = () => applyTheme(resolvedTheme === 'dark' ? 'light' : 'dark');

  return (
    <Ctx.Provider value={{
      lang, setLang: applyLang, font, setFont: applyFont,
      theme, resolvedTheme, setTheme: applyTheme, toggleTheme,
    }}>
      {children}
    </Ctx.Provider>
  );
}
