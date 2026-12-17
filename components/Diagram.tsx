const RULES:[RegExp,string,string[]][]=[
 [/schedul|جدولة|gantt/i,'gantt',['P1','P2','P3','P1']],
 [/process|thread|عملية|خيوط/i,'states',['New','Ready','Running','Waiting','Terminated']],
 [/memory|paging|virtual|ذاكرة|صفحات/i,'memory',['CPU','Page Table','Frame 3','Disk']],
 [/neural|network|شبك|عصب/i,'neural',['Input','Hidden','Hidden','Output']],
 [/search|tree|بحث|شجرة|bfs|dfs|a\*/i,'tree',['Start','A','B','Goal']],
 [/dfa|nfa|automat|finite|حالات|pda|cfg|grammar/i,'dfa',['q0','q1','q2']],
 [/cache|cpu|pipeline|architecture|معالج|كاش/i,'cpu',['CPU','L1 Cache','L2 Cache','RAM']],
 [/compose|android|kotlin|ui|واجهة/i,'tree',['Activity','Column','Text','Button']],
 [/agile|waterfall|scrum|process model|منهجية/i,'flow',['Plan','Design','Build','Test','Release']],
 [/requirement|متطلبات/i,'flow',['Elicit','Analyze','Specify','Validate']],
 [/test|اختبار/i,'flow',['Unit','Integration','System','Acceptance']],
];
function pick(text:string){for(const [re,kind,labels] of RULES) if(re.test(text)) return {kind,labels}; return {kind:'flow',labels:['الفكرة','الخطوات','المثال','النتيجة']};}
export default function Diagram({text,color,caption}:{text:string;color:string;caption:string}){
  const {kind,labels}=pick(text); const W=680,H=190;
  const box=(x:number,y:number,w:number,label:string,fill=color,txt='#fff')=>(
    <g key={label+x}><rect x={x} y={y} width={w} height={52} rx={14} fill={fill}/>
    <text x={x+w/2} y={y+32} textAnchor="middle" fill={txt} fontSize={15} fontWeight={700}>{label}</text></g>);
  const arrow=(x1:number,y1:number,x2:number,y2:number)=>(
    <g key={x1+'-'+x2}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3}/>
    <polygon points={`${x2},${y2} ${x2-10},${y2-6} ${x2-10},${y2+6}`} fill={color}/></g>);
  let body:React.ReactNode=null;
  if(kind==='gantt'){const widths=[150,110,190,120];let x=55;body=<>{widths.map((w,i)=>{const el=<g key={i}>
    <rect x={x} y={70} width={w} height={52} rx={12} fill={color} opacity={1-i*.18}/>
    <text x={x+w/2} y={102} textAnchor="middle" fill="#fff" fontWeight={700}>{labels[i]}</text>
    <text x={x} y={145} fill="currentColor" fontSize={13}>{[0,4,7,12][i]}</text></g>;x+=w+6;return el})}
    <text x={x-6} y={145} fill="currentColor" fontSize={13}>15</text></>;}
  else if(kind==='neural'){const cols=[90,260,430,590];const rows=[[45,95,145],[35,80,125,165],[35,80,125,165],[70,125]];
    body=<>{cols.slice(0,-1).map((x,ci)=>rows[ci].map(y1=>rows[ci+1].map(y2=>
      <line key={ci+y1+y2} x1={x} y1={y1} x2={cols[ci+1]} y2={y2} stroke={color} opacity={.28}/>)))}
      {cols.map((x,ci)=>rows[ci].map(y=><circle key={ci+y} cx={x} cy={y} r={17} fill={color}/>))}
      {labels.map((l,i)=><text key={l} x={cols[i]} y={188} textAnchor="middle" fill="currentColor" fontSize={13}>{l}</text>)}</>;}
  else if(kind==='dfa'){const xs=[110,340,570];body=<>
    {arrow(150,95,292,95)}{arrow(388,95,522,95)}
    <path d="M340 68 Q340 15 395 55" fill="none" stroke={color} strokeWidth={3}/>
    <text x={226} y={78} textAnchor="middle" fill="currentColor" fontWeight={700}>a</text>
    <text x={455} y={78} textAnchor="middle" fill="currentColor" fontWeight={700}>b</text>
    <text x={385} y={30} fill="currentColor" fontWeight={700}>a,b</text>
    {xs.map((x,i)=><g key={x}><circle cx={x} cy={95} r={40} fill="none" stroke={color} strokeWidth={4}/>
      {i===2&&<circle cx={x} cy={95} r={31} fill="none" stroke={color} strokeWidth={2}/>}
      <text x={x} y={102} textAnchor="middle" fill="currentColor" fontSize={18} fontWeight={800}>{labels[i]}</text></g>)}
    <line x1={25} y1={95} x2={66} y2={95} stroke={color} strokeWidth={3}/></>;}
  else if(kind==='tree'){body=<>
    {[[340,42,190,105],[340,42,490,105],[190,105,110,162],[190,105,275,162],[490,105,420,162],[490,105,565,162]].map(([x1,y1,x2,y2],i)=>
      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} opacity={.55}/>)}
    {box(275,16,130,labels[0])}{box(130,82,120,labels[1])}{box(430,82,120,labels[2])}
    {box(505,140,120,labels[3])}<circle cx={170} cy={162} r={20} fill={color}/><circle cx={275} cy={162} r={20} fill={color} opacity={.65}/></>;}
  else {const n=labels.length;const w=Math.min(132,(W-80-(n-1)*34)/n);const total=n*w+(n-1)*34;let x=(W-total)/2;
    body=<>{labels.map((l,i)=>{const el=<g key={l+i}>{box(x,68,w,l,color)}{i<n-1&&arrow(x+w+4,94,x+w+30,94)}</g>;x+=w+34;return el})}</>;}
  return <figure className="diagram"><svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={caption}>{body}</svg>
    <figcaption>{caption}</figcaption></figure>;
}
