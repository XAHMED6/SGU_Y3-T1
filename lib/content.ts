import raw from '@/data/content.json';
import yt from '@/data/youtube.json';
import type { Subject, YoutubeData } from './types';
const ICONS:Record<string,string>={cs301:'🖥️',cs302:'🤖',cs303:'📱',cs304:'🧩',cs412:'🔤',it312:'⚙️'};
/* Reference cover colors, sampled from frame-010 and photo-corrected toward
   the saturated originals, in the reference row order (right→left):
   red #ef6355, teal #22b8a6, blue #2f86eb, amber #eda20f, purple #9d5bb5.
   The reference has five books; the sixth uses saturated green #37b24d. */
const COLORS:Record<string,[string,string]>={cs301:['#ef6355','#ef6355'],cs302:['#22b8a6','#22b8a6'],
  cs303:['#2f86eb','#2f86eb'],cs304:['#eda20f','#eda20f'],cs412:['#9d5bb5','#9d5bb5'],it312:['#37b24d','#37b24d']};
/* Real page counts of the remade subject PDFs in public/pdfs (pdfinfo). */
export const PDF_PAGES:Record<string,number>={cs301:142,cs302:110,cs303:175,cs304:126,cs412:97,it312:59};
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
