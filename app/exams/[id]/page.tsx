import Link from 'next/link'; import { notFound } from 'next/navigation';
import { subjects, getSubject } from '@/lib/content'; import Quiz from '@/components/Quiz';
export function generateStaticParams(){return subjects.map(s=>({id:s.id}))}
export default async function ExamPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params; const s=getSubject(id); if(!s)notFound();
  const all=s.lectures.flatMap(l=>l.quiz);
  return <main className="reading"><Link href="/exams" className="btn plain">→ الاختبارات</Link>
  <h1 className="large-title ltr" style={{textAlign:'start'}}>{s.code}</h1>
  <p className="secondary">اختبار {s.titleAr} الشامل · {all.length} سؤال</p>
  <Quiz questions={all} title={`اختبار ${s.titleAr}`}/>
  <h2 className="title2" style={{margin:'32px 0 12px'}}>اختبار كل درس لوحده</h2>
  <div className="list">{s.lectures.map(l=><Link key={l.index} className="list-row" href={`/subjects/${s.id}/lessons/${l.index}`}>
    <span>{l.kind==='lab'?'🧪':'🎓'}</span><span className="headline">{l.titleAr}</span>
    <span className="chip">{l.quiz.length} سؤال</span><span className="chev">›</span></Link>)}</div></main>;
}
