import Link from 'next/link'; import { subjects } from '@/lib/content';
export default function Exams(){return <main><h1 className="large-title">📝 الاختبارات</h1>
<p className="secondary">اختر مادة وابدأ اختبارًا بتصحيح فوري وشرح ومراجعة للغلطات.</p>
<div className="grid" style={{marginTop:20}}>{subjects.map(s=><Link key={s.id} href={`/exams/${s.id}`} className="card subject-card">
<div className="subject-band" style={{background:`linear-gradient(90deg,${s.color},${s.color2})`}}/>
<span className="headline ltr" style={{fontSize:'1.25rem'}}>{s.code}</span><br/><span className="secondary">{s.titleAr}</span><br/>
<span className="chip" style={{marginTop:12}}>📝 {s.lectures.reduce((n,l)=>n+l.quiz.length,0)} سؤال</span></Link>)}</div></main>}
