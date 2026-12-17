'use client';
import { useMemo, useState } from 'react'; import type { QuizQ } from '@/lib/types'; import { useSettings } from './Providers';
function shuffle<T>(a:T[]){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
export default function Quiz({questions,title}:{questions:QuizQ[];title:string}){
  const {lang}=useSettings(); const [count,setCount]=useState(10); const [run,setRun]=useState<QuizQ[]|null>(null);
  const [i,setI]=useState(0); const [picked,setPicked]=useState<number|null>(null); const [score,setScore]=useState(0);
  const [wrong,setWrong]=useState<QuizQ[]>([]); const [done,setDone]=useState(false);
  const start=(qs?:QuizQ[])=>{setRun(shuffle(qs??questions).slice(0,qs?qs.length:count));setI(0);setPicked(null);setScore(0);setWrong([]);setDone(false)};
  if(!questions.length) return <p className="secondary">{lang==='ar'?'لا توجد أسئلة هنا بعد.':'No questions yet.'}</p>;
  if(!run) return <div className="card" style={{padding:22}}><h3 className="display title2">{title}</h3>
    <p className="secondary">{questions.length} {lang==='ar'?'سؤال متاح، تصحيح فوري مع شرح.':'questions, instant feedback.'}</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{[10,20,questions.length].filter((v,ix,a)=>a.indexOf(v)===ix).map(n=>(
      <button key={n} className={count===n?'btn':'btn tinted'} onClick={()=>setCount(n)}>{n===questions.length?(lang==='ar'?'الكل':'All'):n}</button>))}
      <button className="btn gold" onClick={()=>start()}>{lang==='ar'?'ابدأ الاختبار':'Start test'}</button></div></div>;
  if(done) return <div className="card" style={{textAlign:'center',padding:22}}>
    <p className="eyebrow" style={{margin:0}}>{score/run.length>=.7?(lang==='ar'?'أحسنت، نتيجة ممتازة':'Great job'):(lang==='ar'?'كمّل، هتوصل':'Keep going')}</p>
    <h3 className="title1">{score} / {run.length}</h3>
    <p className="secondary">{Math.round(score/run.length*100)}%</p>
    <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap'}}>
      {wrong.length>0&&<button className="btn gold" onClick={()=>start(wrong)}>{lang==='ar'?'أعد الغلطات':'Retry wrong'} ({wrong.length})</button>}
      <button className="btn tinted" onClick={()=>setRun(null)}>{lang==='ar'?'اختبار جديد':'New test'}</button></div></div>;
  const q=run[i];
  return <div className="card" style={{padding:22}}>
    <div className="progress" aria-hidden><i style={{width:`${(i+(picked!==null?1:0))/run.length*100}%`}}/></div>
    <p className="footnote" style={{marginTop:10}}>{i+1} / {run.length} · {lang==='ar'?'النتيجة':'Score'} {score}</p>
    <h3 className="title2 ltr" style={{textAlign:'start',lineHeight:1.5}}>{q.q}</h3>
    {q.options.map((op,ix)=>{const cls=picked===null?'':ix===q.answer?'correct':ix===picked?'wrong':'';
      return <button key={ix} className={`quiz-opt ltr ${cls}`} disabled={picked!==null}
        onClick={()=>{setPicked(ix); if(ix===q.answer)setScore(s=>s+1); else setWrong(w=>[...w,q]);}}>
        {String.fromCharCode(65+ix)}. {op}{picked!==null&&ix===q.answer?' ✓':picked===ix?' ✗':''}</button>})}
    {picked!==null&&<><div className="callout">{picked===q.answer?(lang==='ar'?'إجابة صحيحة. ':'Correct. '):(lang==='ar'?'إجابة غلط. ':'Not quite. ')}{q.why||''}</div>
      <button className="btn gold" onClick={()=>{if(i+1>=run.length)setDone(true);else{setI(i+1);setPicked(null)}}}>
      {i+1>=run.length?(lang==='ar'?'النتيجة':'Result'):(lang==='ar'?'التالي':'Next')} ←</button></>}
  </div>;
}
