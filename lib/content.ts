import raw from '@/data/content.json';
import yt from '@/data/youtube.json';
import type { Subject, YoutubeData } from './types';
const ICONS:Record<string,string>={cs301:'🖥️',cs302:'🤖',cs303:'📱',cs304:'🧩',cs412:'🔤',it312:'⚙️'};
const COLOR2:Record<string,string>={cs301:'#f59e0b',cs302:'#ec4899',cs303:'#22c55e',cs304:'#f97316',cs412:'#06b6d4',it312:'#eab308'};
type RawSubject=Subject&{dark?:string};
export const subjects:Subject[]=(raw as unknown as {subjects:RawSubject[]}).subjects.map(s=>({
  ...s, icon:ICONS[s.id]??'📚', color2:COLOR2[s.id]??s.color,
  lectures:s.lectures.map(l=>({...l,sections:l.sections.map(sec=>({...sec,points:(sec as any).summaryAr??sec.points??[]}))})),
}));
export const youtube = yt as unknown as YoutubeData;
export const getSubject = (id: string) => subjects.find(s => s.id === id);
export const totals = {
  lectures: subjects.reduce((n,s)=>n+s.lectures.filter(l=>l.kind==='lecture').length,0),
  labs: subjects.reduce((n,s)=>n+s.lectures.filter(l=>l.kind==='lab').length,0),
  questions: subjects.reduce((n,s)=>n+s.lectures.reduce((m,l)=>m+l.quiz.length,0),0),
  important: subjects.reduce((n,s)=>n+s.lectures.reduce((m,l)=>m+l.important.length,0),0),
};
