import Link from 'next/link'; import { notFound } from 'next/navigation';
import { subjects, getSubject, youtube } from '@/lib/content'; import VideoEmbed from '@/components/VideoEmbed';
export function generateStaticParams(){return subjects.map(s=>({id:s.id}))}
export default async function SubjectPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params; const s=getSubject(id); if(!s)notFound();
  const lectures=s.lectures.filter(l=>l.kind==='lecture'), labs=s.lectures.filter(l=>l.kind==='lab');
  const quiz=s.lectures.reduce((n,l)=>n+l.quiz.length,0); const yt=youtube[s.id];
  const Group=({title,items,icon}:{title:string;items:typeof lectures;icon:string})=>items.length?(
    <section style={{marginTop:28}}><h2 className="title2" style={{marginBottom:12}}>{icon} {title} ({items.length})</h2>
    <div className="list">{items.map(l=><Link key={l.index} className="list-row" href={`/subjects/${s.id}/lessons/${l.index}`}>
      <span className="icon-chip" style={{width:40,height:40,fontSize:19,background:l.kind==='lab'?'linear-gradient(135deg,#0a84ff,#64d2ff)':`linear-gradient(135deg,${s.color},${s.color2})`}}>{icon}</span>
      <span><span className="headline">{l.titleAr}</span><br/><span className="footnote">{l.titleEn} · {l.sections.length} أقسام · {l.quiz.length} سؤال</span></span>
      <span className={`chip`} style={l.kind==='lab'?{background:'rgba(10,132,255,.15)',color:'var(--accent-text)'}:{}}>{l.kind==='lab'?'لاب عملي':'محاضرة'}</span>
      <span className="chev">›</span></Link>)}</div></section>):null;
  return <main>
    <Link href="/" className="btn plain">→ كل المواد</Link>
    <div className="card" style={{marginTop:12}}>
      <div className="subject-band" style={{background:`linear-gradient(90deg,${s.color},${s.color2})`}}/>
      <div style={{display:'flex',gap:16,alignItems:'center',flexWrap:'wrap'}}>
        <span className="icon-chip" style={{width:64,height:64,fontSize:32,background:`linear-gradient(135deg,${s.color},${s.color2})`}}>{s.icon}</span>
        <div><h1 className="large-title ltr" style={{textAlign:'start'}}>{s.code}</h1>
        <p className="secondary" style={{margin:'4px 0'}}>{s.titleAr} · {s.titleEn}</p></div>
      </div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:18}}>
        <a className="btn" href={`../../pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">📄 ملف المادة PDF</a>
        <Link className="btn tinted" href={`/read/${s.id}`}>📖 قراءة المادة كاملة</Link>
        <Link className="btn tinted" href={`/exams/${s.id}`}>📝 اختبار المادة ({quiz})</Link>
      </div>
    </div>
    {yt?.playlist&&<section style={{marginTop:28}}><h2 className="title2" style={{marginBottom:12}}>▶️ قائمة فيديوهات المادة</h2>
      <VideoEmbed video={yt.playlist} label="شاهد القائمة"/></section>}
    <Group title="المحاضرات" items={lectures} icon="🎓"/>
    <Group title="اللابات العملية" items={labs} icon="🧪"/>
  </main>;
}
