import { useEffect, useRef, useState } from "react";

interface Track {
  title: string;
  artist: string;
  src: string;
  thumb: string;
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
  const [volume, setVolume] = useState<number>(() => Number(localStorage.getItem("musicVolume") ?? 0.5));
  const [progress, setProgress] = useState(0);

  const track = PLAYLIST[index];

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volume;
  }, [volume]);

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

  function onVolume(e: React.ChangeEvent<HTMLInputElement>) {
    const v = Number(e.target.value);
    setVolume(v);
    localStorage.setItem("musicVolume", String(v));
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
            <button onClick={() => setExpanded(false)} className="text-neutral-400 hover:text-neutral-700">✕</button>
          </div>
          <div className="h-1 bg-neutral-200 rounded-full mb-3 cursor-pointer" onClick={seek}>
            <div className="h-full bg-secondary rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center justify-between">
            <button onClick={() => playTrack((index - 1 + PLAYLIST.length) % PLAYLIST.length)} className="text-neutral-600">⏮</button>
            <button onClick={togglePlay} className="w-10 h-10 bg-secondary text-white rounded-full flex items-center justify-center">
              {playing ? "⏸" : "▶"}
            </button>
            <button onClick={() => playTrack((index + 1) % PLAYLIST.length)} className="text-neutral-600">⏭</button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={onVolume}
            className="w-full mt-2 accent-secondary"
          />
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
          🎵
        </button>
      )}
    </div>
  );
}
