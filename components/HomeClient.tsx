'use client';
import Link from 'next/link'; import { useMemo, useState } from 'react';
import { motion } from 'framer-motion'; import { useSettings } from './Providers';
type Summary={id:string;code:string;titleAr:string;titleEn:string;color:string;color2:string;icon:string;lectures:number;labs:number;quiz:number};
type SearchItem={subjectId:string;code:string;index:number;kind:string;titleAr:string;titleEn:string};
export default function HomeClient({subjects,searchIndex,totals}:{subjects:Summary[];searchIndex:SearchItem[];totals:any}){
  const {lang}=useSettings(); const [q,setQ]=useState('');
  const results=useMemo(()=>{ if(!q.trim())return[]; const needle=q.trim().toLowerCase();
    return searchIndex.filter(l=>(l.titleAr+' '+l.titleEn+' '+l.code).toLowerCase().includes(needle)).slice(0,12);},[q,searchIndex]);
  return <>
    <section style={{padding:'28px 0 8px'}}>
      <p className="footnote" style={{fontWeight:700,color:'var(--accent-text)'}}>{lang==='ar'?'شرح المنهج كله، بهدوء ووضوح':'The whole curriculum, calmly explained'}</p>
      <h1 className="large-title" style={{fontSize:'clamp(2.125rem,6vw,3.5rem)',maxWidth:760}}>{lang==='ar'?'ذاكر موادك الستة من مكان واحد':'Study all six subjects in one place'}</h1>
      <p className="secondary" style={{maxWidth:680,lineHeight:1.8}}>{lang==='ar'
        ?'شرح مفصّل بالعربي، فيديو لكل درس، ملف PDF معاد عمله بواجهة قراءة مريحة، واختبار لكل مادة. المحاضرات لوحدها واللابات لوحدها، وكل حاجة في مكانها.'
        :'Detailed Arabic explanation, a video for every lesson, a remade readable PDF, and a test for every subject.'}</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'16px 0'}}>
        <span className="chip">🎓 {totals.lectures} {lang==='ar'?'محاضرة':'lectures'}</span>
        <span className="chip">🧪 {totals.labs} {lang==='ar'?'لاب':'labs'}</span>
        <span className="chip">⭐ {totals.important} {lang==='ar'?'سؤال مهم':'important questions'}</span>
        <span className="chip">📝 {totals.questions} {lang==='ar'?'سؤال اختبار':'test questions'}</span>
        <Link className="btn" href="/exams">{lang==='ar'?'ادخل الاختبارات':'Take a test'} ←</Link>
      </div>
      <input type="search" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search"
        placeholder={lang==='ar'?'ابحث عن محاضرة أو لاب…':'Search lessons…'} style={{maxWidth:560}}/>
      {results.length>0&&<div className="list" style={{maxWidth:560,marginTop:10}}>{results.map(l=>(
        <Link key={l.subjectId+l.index} className="list-row" href={`/subjects/${l.subjectId}/lessons/${l.index}`}>
          <span>{l.kind==='lab'?'🧪':'🎓'}</span><span><span className="headline">{lang==='ar'?l.titleAr:l.titleEn}</span><br/>
          <span className="footnote ltr">{l.code}</span></span><span className="chev">›</span></Link>))}</div>}
    </section>
    <h2 className="title1" style={{margin:'28px 0 16px'}}>{lang==='ar'?'المواد':'Subjects'}</h2>
    <div className="grid">{subjects.map((s,i)=>{const lec=s.lectures; const lab=s.labs; const quiz=s.quiz;
      return <motion.div key={s.id} initial={{opacity:0,y:24}} animate={{opacity:1,y:0}}
        transition={{delay:i*.07,duration:.4,ease:[.32,.72,0,1]}}>
        <Link href={`/subjects/${s.id}`} className="card subject-card" aria-label={s.code}>
          <div className="subject-band" style={{background:`linear-gradient(90deg,${s.color},${s.color2})`}}/>
          <div style={{display:'flex',gap:14,alignItems:'center'}}>
            <span className="icon-chip" style={{background:`linear-gradient(135deg,${s.color},${s.color2})`}} aria-hidden>{s.icon}</span>
            <span><span className="headline ltr" style={{fontSize:'1.25rem'}}>{s.code}</span><br/>
            <span className="secondary">{lang==='ar'?s.titleAr:s.titleEn}</span></span>
          </div>
          <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:16}}>
            <span className="chip">🎓 {lec} {lang==='ar'?'محاضرة':'lectures'}</span>
            {lab>0&&<span className="chip">🧪 {lab} {lang==='ar'?'لاب':'labs'}</span>}
            <span className="chip">▶️ {lang==='ar'?'فيديوهات':'Videos'}</span>
            <span className="chip">📄 PDF</span><span className="chip">📝 {quiz}</span>
          </div>
        </Link></motion.div>})}
    </div>
  </>;
}
