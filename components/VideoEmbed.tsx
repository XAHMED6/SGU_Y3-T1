'use client';
import { useState } from 'react';
import type { VideoInfo } from '@/lib/types';

export function youtubeId(url: string) {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/* Click-to-load facade: thumbnail + play button first (fast, no iframe weight),
   the real YouTube player loads only when the student taps play. */
export default function VideoEmbed({ video, label }: { video: VideoInfo; label: string }) {
  const [play, setPlay] = useState(false);
  const [thumbOk, setThumbOk] = useState(true);
  const [thumbLoaded, setThumbLoaded] = useState(false);
  const id = youtubeId(video.url);
  if (!id) return (
    <a className="btn tinted" href={video.url} target="_blank" rel="noreferrer">{label} على YouTube</a>
  );
  if (!play) return (
    <button type="button" className="video-facade" onClick={() => setPlay(true)}
      aria-label={`تشغيل الفيديو: ${video.title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {thumbOk && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" onError={() => setThumbOk(false)} onLoad={() => setThumbLoaded(true)} style={{ opacity: thumbLoaded ? 1 : 0 }} />}
      <span className="video-shade" aria-hidden />
      <span className="video-play" aria-hidden>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M8 5.5v13l11-6.5-11-6.5Z" />
        </svg>
      </span>
      <span className="video-meta">
        <span className="v-title">{video.title}</span>
        <span className="v-sub">{video.channel} · YouTube · دوس للتشغيل</span>
      </span>
    </button>
  );
  return (
    <iframe className="video-frame" loading="lazy" allowFullScreen title={video.title}
      allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} />
  );
}
