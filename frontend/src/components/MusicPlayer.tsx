import { useEffect, useRef, useState } from "react";

interface Track {
  title: string;
  artist: string;
  src: string;
  thumb: string;
}

function MusicIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l10-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="16" cy="16" r="3" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

function PreviousIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 5v14M18 6l-8 6 8 6V6Z" /></svg>;
}

function NextIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 5v14M6 6l8 6-8 6V6Z" /></svg>;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return playing
    ? <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 6v12M16 6v12" /></svg>
    : <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="m8 5 11 7-11 7V5Z" /></svg>;
}

const PLAYLIST: Track[] = [
  { title: "古风", artist: "活泼", src: "/audio/bgm2.mp3", thumb: "/images/20.jpg" },
  { title: "宁静的森林", artist: "自然之声", src: "/audio/bgm1.mp3", thumb: "/images/11.jpg" },
];

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(0);

  const track = PLAYLIST[index];

  function playTrack(i: number) {
    setIndex(i);
    const a = audioRef.current;
    if (!a) return;
    a.src = PLAYLIST[i].src;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }

  function togglePlay() {
    const a = audioRef.current;
    if (!a) return;
    if (!a.src) a.src = track.src;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }

  function onTimeUpdate() {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    setProgress((a.currentTime / a.duration) * 100);
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    a.currentTime = a.duration * ratio;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <audio
        ref={audioRef}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => playTrack((index + 1) % PLAYLIST.length)}
      />
      {expanded ? (
        <div className="bg-white rounded-xl shadow-card-hover w-72 p-3 fade-in">
          <div className="flex items-center gap-3 mb-3">
            <img src={track.thumb} alt="" className="w-12 h-12 rounded object-cover" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{track.title}</div>
              <div className="text-xs text-neutral-500 truncate">{track.artist}</div>
            </div>
            <button onClick={() => setExpanded(false)} className="text-neutral-400 hover:text-neutral-700" title="关闭"><CloseIcon /></button>
          </div>
          <div className="h-1 bg-neutral-200 rounded-full mb-3 cursor-pointer" onClick={seek}>
            <div className="h-full bg-secondary rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center justify-between">
            <button onClick={() => playTrack((index - 1 + PLAYLIST.length) % PLAYLIST.length)} className="text-neutral-600" title="上一首"><PreviousIcon /></button>
            <button onClick={togglePlay} className="w-10 h-10 bg-secondary text-white rounded-full flex items-center justify-center">
              <PlayIcon playing={playing} />
            </button>
            <button onClick={() => playTrack((index + 1) % PLAYLIST.length)} className="text-neutral-600" title="下一首"><NextIcon /></button>
          </div>
          <div className="mt-2 space-y-1">
            {PLAYLIST.map((t, i) => (
              <button
                key={t.title}
                onClick={() => playTrack(i)}
                className={`w-full text-left text-xs px-2 py-1 rounded ${i === index ? "bg-secondary/10 text-secondary" : "hover:bg-neutral-100"}`}
              >
                {t.title} — {t.artist}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setExpanded(true)}
          className="w-12 h-12 bg-secondary text-white rounded-full shadow-card-hover flex items-center justify-center hover:bg-secondary/90"
          title="背景音乐"
        >
          <MusicIcon />
        </button>
      )}
    </div>
  );
}
