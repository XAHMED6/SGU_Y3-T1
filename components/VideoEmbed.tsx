'use client';
import { useState } from 'react'; import type { VideoInfo } from '@/lib/types';
export function youtubeId(url:string){ const m=url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); return m?m[1]:null; }
export default function VideoEmbed({video,label}:{video:VideoInfo;label:string}){
  const [play,setPlay]=useState(false); const id=youtubeId(video.url);
  if(!id) return <a className="btn tinted" href={video.url} target="_blank" rel="noreferrer">▶️ {label}</a>;
  if(!play) return <button className="card" onClick={()=>setPlay(true)} style={{width:'100%',textAlign:'start',border:0,color:'var(--label)'}}
    aria-label={`Play: ${video.title}`}>
    <span style={{fontSize:40}} aria-hidden>▶️</span>
    <span className="headline" style={{display:'block',marginTop:8}}>{video.title}</span>
    <span className="footnote">{video.channel} · YouTube</span></button>;
  return <iframe className="video-frame" loading="lazy" allowFullScreen title={video.title}
    allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}/>;
}
