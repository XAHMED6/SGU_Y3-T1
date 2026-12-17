import Link from 'next/link'; import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube } from '@/lib/content';
import VideoEmbed from '@/components/VideoEmbed'; import Quiz from '@/components/Quiz';
import Narration from '@/components/Narration'; import { buildNarrationSections } from '@/lib/narration';
export function generateStaticParams(){return subjects.flatMap(s=>s.lectures.map(l=>({id:s.id,index:String(l.index)})))}
export default async function LessonPage({params}:{params:Promise<{id:string;index:string}>}){
  const {id,index}=await params; const s=getSubject(id); const l=s?.lectures[Number(index)];
  if(!s||!l)notFound();
  const yt=youtube[s.id]?.lessons.find(v=>v.index===l.index);
  const video=yt?.video||youtube[s.id]?.playlist;
  return <main className="reading">
    <Link href={`/subjects/${s.id}`} className="btn plain">→ {s.code}</Link>
    <p style={{margin:'12px 0 0'}}><span className="chip" style={l.kind==='lab'?{background:'rgba(10,132,255,.15)',color:'var(--accent-text)'}:{}}>
      {l.kind==='lab'?'🧪 لاب عملي — خطوات وكود ونتيجة':'🎓 محاضرة — شرح نظري'}</span></p>
    <h1 className="large-title" style={{marginTop:10}}>{l.titleAr}</h1>
    <p className="secondary ltr" style={{textAlign:'start'}}>{l.titleEn}</p>
    <section style={{margin:'24px 0'}}><h2 className="title2" style={{marginBottom:12}}>▶️ فيديو الشرح</h2>
      {video?<><VideoEmbed video={video} label="شاهد الفيديو"/>
        <p className="footnote">{yt?.video?'فيديو الدرس':'فيديو/قائمة المادة'} · {video.channel} · <a href={video.url} target="_blank" rel="noreferrer" style={{color:'var(--accent-text)'}}>افتح على YouTube</a></p></>
      :yt?.searchUrl?<a className="btn tinted" href={yt.searchUrl} target="_blank" rel="noreferrer">🔎 ابحث عن فيديو الدرس على YouTube</a>
      :<p className="secondary">لا يوجد فيديو مرتبط بعد.</p>}
    </section>
    <Narration subjectId={s.id} lectureIndex={l.index} color={s.color} lab={l.lab}
      sections={buildNarrationSections(l.sections.map(sec=>({title:sec.title,bodyAr:sec.bodyAr,points:sec.points,paras:sec.paras,diagramAfter:sec.diagramAfter,table:sec.table,enrichment:sec.enrichment})),{subjectId:s.id,lectureIndex:l.index,kind:l.kind})} />
    {l.important.length>0&&<section style={{marginTop:36}}><h2 className="title1">⭐ الأسئلة المهمة</h2>
      <div className="list" style={{marginTop:12}}>{l.important.map((q,i)=>
        <details key={i} className="list-row" style={{display:'block'}}><summary className="headline" style={{cursor:'pointer',minHeight:44}}>{q.q}</summary>
        <p className="secondary" style={{lineHeight:1.8}}>{q.a}</p></details>)}</div></section>}
    <section style={{marginTop:36}}><h2 className="title1" style={{marginBottom:12}}>📝 اختبار الدرس</h2>
      <Quiz questions={l.quiz} title={l.titleAr}/></section>
    <nav style={{display:'flex',justifyContent:'space-between',marginTop:32,gap:8}}>
      {l.index>0?<Link className="btn tinted" href={`/subjects/${s.id}/lessons/${l.index-1}`}>→ السابق</Link>:<span/>}
      {l.index<s.lectures.length-1&&<Link className="btn tinted" href={`/subjects/${s.id}/lessons/${l.index+1}`}>التالي ←</Link>}
    </nav>
  </main>;
}
