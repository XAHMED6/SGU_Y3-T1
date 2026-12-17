/* Thin white line-art cover motifs, like the reference covers:
   target rings, layered diamond, wave, crossing curves, rising line, chip. */
const P = {
  fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const,
};
export default function Motif({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden focusable={false}>
      {id === 'cs301' && (<>
        <circle cx="60" cy="60" r="42" {...P} opacity=".55" />
        <circle cx="60" cy="60" r="28" {...P} opacity=".75" />
        <circle cx="60" cy="60" r="14" {...P} />
        <circle cx="60" cy="60" r="3.5" fill="currentColor" />
      </>)}
      {id === 'cs302' && (<>
        <path d="M60 26 L102 48 L60 70 L18 48 Z" {...P} />
        <path d="M18 64 L60 86 L102 64" {...P} opacity=".75" />
        <path d="M18 80 L60 102 L102 80" {...P} opacity=".5" />
        <circle cx="60" cy="48" r="3.5" fill="currentColor" />
      </>)}
      {id === 'cs303' && (<>
        <path d="M12 78 C34 78 36 38 56 38 C76 38 78 82 96 72" {...P} />
        <circle cx="100" cy="68" r="4" {...P} />
        <circle cx="14" cy="78" r="3" fill="currentColor" />
      </>)}
      {id === 'cs304' && (<>
        <path d="M22 22 V98 H104" {...P} opacity=".7" />
        <path d="M30 34 C52 84 74 88 100 92" {...P} />
        <path d="M30 92 C54 88 76 70 100 30" {...P} />
        <circle cx="66" cy="76" r="3.5" fill="currentColor" />
      </>)}
      {id === 'cs412' && (<>
        <path d="M16 92 C44 84 72 58 102 30" {...P} />
        <circle cx="104" cy="28" r="4" {...P} />
        {[[30,96],[48,70],[66,88],[84,52],[40,44],[92,84]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="2.2" fill="currentColor" opacity=".8" />
        ))}
      </>)}
      {id === 'it312' && (<>
        <rect x="36" y="36" width="48" height="48" rx="4" {...P} />
        <rect x="50" y="50" width="20" height="20" rx="2" {...P} opacity=".75" />
        {[46,60,74].map(v => (<g key={v}>
          <path d={`M${v} 36 V20 M${v} 84 V100 M36 ${v} H20 M84 ${v} H100`} {...P} opacity=".7" />
        </g>))}
      </>)}
      {!['cs301','cs302','cs303','cs304','cs412','it312'].includes(id) && (
        <circle cx="60" cy="60" r="34" {...P} />
      )}
    </svg>
  );
}
