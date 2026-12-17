'use client';
import Link from 'next/link'; import { usePathname } from 'next/navigation'; import { useSettings } from './Providers';
export default function Nav(){
  const path=usePathname(); const {lang}=useSettings();
  const tabs=[['/','🏠',lang==='ar'?'الرئيسية':'Home'],['/exams','📝',lang==='ar'?'الاختبارات':'Exams'],['/settings','⚙️',lang==='ar'?'الإعدادات':'Settings']];
  return <>
    <header className="topbar glass"><Link href="/" className="headline" style={{fontSize:'1.125rem'}}>📚 {lang==='ar'?'منهج الجامعة':'University Curriculum'}</Link>
      <span className="footnote" style={{marginInlineStart:'auto'}}>6 {lang==='ar'?'مواد':'subjects'} · 53 {lang==='ar'?'محاضرة ولاب':'lessons'}</span></header>
    <nav className="tabbar glass" aria-label="Main">{tabs.map(([href,icon,label])=>(
      <Link key={href} href={href} className={path===href||(href!=='/'&&path.startsWith(href))?'active':''}><span aria-hidden style={{fontSize:20}}>{icon}</span>{label}</Link>))}
    </nav></>;
}
