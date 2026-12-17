'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
type Lang='ar'|'en';
const Ctx=createContext<{lang:Lang;setLang:(l:Lang)=>void;font:number;setFont:(n:number)=>void}>({lang:'ar',setLang:()=>{},font:1,setFont:()=>{}});
export const useSettings=()=>useContext(Ctx);
export default function Providers({children}:{children:ReactNode}){
  const [lang,setLangState]=useState<Lang>('ar'); const [font,setFontState]=useState(1);
  useEffect(()=>{const l=localStorage.getItem('manhaj-lang') as Lang|null;const f=parseFloat(localStorage.getItem('manhaj-font')||'1');
    if(l)applyLang(l); if(f)applyFont(f);},[]);
  const applyLang=(l:Lang)=>{setLangState(l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';localStorage.setItem('manhaj-lang',l)};
  const applyFont=(n:number)=>{const v=Math.min(1.4,Math.max(.85,n));setFontState(v);document.documentElement.style.setProperty('--font-scale',String(v));localStorage.setItem('manhaj-font',String(v))};
  return <Ctx.Provider value={{lang,setLang:applyLang,font,setFont:applyFont}}>{children}</Ctx.Provider>;
}
