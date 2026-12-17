'use client';
import { useSettings } from '@/components/Providers';
export default function Settings(){const {lang,setLang,font,setFont}=useSettings();
 return <main className="reading"><h1 className="large-title">⚙️ {lang==='ar'?'الإعدادات':'Settings'}</h1>
 <div className="list" style={{marginTop:20}}>
  <div className="list-row"><span className="headline">{lang==='ar'?'اللغة':'Language'}</span>
   <span style={{marginInlineStart:'auto',display:'flex',gap:8}}>
    <button className={lang==='ar'?'btn':'btn tinted'} onClick={()=>setLang('ar')}>العربية</button>
    <button className={lang==='en'?'btn':'btn tinted'} onClick={()=>setLang('en')}>English</button></span></div>
  <div className="list-row"><span className="headline">{lang==='ar'?'حجم الخط':'Font size'}</span>
   <span style={{marginInlineStart:'auto',display:'flex',gap:8,alignItems:'center'}}>
    <button className="btn tinted" aria-label="Decrease font" onClick={()=>setFont(font-.05)}>A−</button>
    <span>{Math.round(font*100)}%</span>
    <button className="btn tinted" aria-label="Increase font" onClick={()=>setFont(font+.05)}>A+</button>
    <button className="btn plain" onClick={()=>setFont(1)}>{lang==='ar'?'إعادة ضبط':'Reset'}</button></span></div>
 </div>
 <p className="footnote" style={{marginTop:16}}>{lang==='ar'?'المظهر الفاتح/الداكن يتبع إعدادات جهازك تلقائيًا.':'Light/dark appearance follows your device automatically.'}</p>
 </main>}
