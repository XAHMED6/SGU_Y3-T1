import Link from 'next/link'; import { notFound } from 'next/navigation';
import { subjects, getSubject } from '@/lib/content'; import PrintButton from '@/components/PrintButton';
export function generateStaticParams(){return subjects.map(s=>({id:s.id}))}
export default async function ReadPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params; const s=getSubject(id); if(!s)notFound();
  return <main className="reading"><div className="no-print" style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    <Link href={`/subjects/${s.id}`} className="btn plain">→ {s.code}</Link>
    <a className="btn" href={`../../pdfs/${s.id}.pdf`} target="_blank" rel="noreferrer">📄 افتح PDF المادة</a><PrintButton/></div>
  <header style={{textAlign:'center',padding:'48px 0 24px'}}>
    <div style={{fontSize:64}}>{s.icon}</div><h1 className="large-title ltr">{s.code}</h1>
    <p className="title2">{s.titleAr}</p><p className="secondary">{s.titleEn}</p></header>
  <nav className="card"><h2 className="title2">المحتويات</h2><ol style={{lineHeight:2}}>
    {s.lectures.map(l=><li key={l.index}><a href={`#lesson-${l.index}`}>{l.kind==='lab'?'🧪 ':'🎓 '}{l.titleAr}</a></li>)}</ol></nav>
  {s.lectures.map(l=><article key={l.index} id={`lesson-${l.index}`} className="explanation" style={{marginTop:48}}>
    <p><span className="chip">{l.kind==='lab'?'🧪 لاب عملي':'🎓 محاضرة'}</span></p>
    <h2 className="title1">{l.titleAr}</h2><p className="secondary ltr" style={{textAlign:'start'}}>{l.titleEn}</p>
    {l.sections.map((sec,i)=><section key={i}><h3>{sec.title}</h3>
      {sec.bodyAr.split(/\n{2,}/).map((p,j)=><p key={j}>{p}</p>)}</section>)}
  </article>)}</main>;
}
