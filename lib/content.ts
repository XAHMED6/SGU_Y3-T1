import raw from '@/data/content.json';
import yt from '@/data/youtube.json';
import type { Subject, YoutubeData } from './types';
const ICONS:Record<string,string>={cs301:'🖥️',cs302:'🤖',cs303:'📱',cs304:'🧩',cs412:'🔤',it312:'⚙️'};
/* Tasteful per-subject identity colors (Apple system-color family).
   color = primary, color2 = gradient partner. Used as tints/tiles, never as walls of color. */
const COLORS:Record<string,[string,string]>={cs301:['#e07b00','#ff9500'],cs302:['#5856d6','#7d7aff'],
  cs303:['#0090a8','#30b0c7'],cs304:['#e0234e','#ff6482'],cs412:['#1e7a34','#34c759'],it312:['#9333c7','#bf5af2']};
type RawSubject=Subject&{dark?:string};
export const subjects:Subject[]=(raw as unknown as {subjects:RawSubject[]}).subjects.map(s=>({
  ...s, icon:ICONS[s.id]??'📚', color:COLORS[s.id]?.[0]??s.color, color2:COLORS[s.id]?.[1]??s.color,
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
