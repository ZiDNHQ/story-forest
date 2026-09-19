import SimpleIcon from "./SimpleIcon";
import { useEffect, useRef, useState } from "react";

interface VideoBackgroundProps {
  // 本地路径如 "/videos/bg.mp4"，或 URL 如 "https://.../bg.mp4"
  src: string;
  // 海报图，视频加载前/失败时显示
  poster?: string;
}

// 全屏背景视频：自动播放、循环、铺满屏幕
// 浏览器规则：自动播放必须静音，所以默认静音
// 加一个右下角喇叭按钮，用户点一下就能开声音（视为主动交互）
export default function VideoBackground({ src, poster }: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    const tryPlay = () => v.play().catch(() => {});
    tryPlay();
    // 用户首次交互后再尝试播放
    const onUser = () => {
      tryPlay();
      window.removeEventListener("click", onUser);
      window.removeEventListener("touchstart", onUser);
    };
    window.addEventListener("click", onUser);
    window.addEventListener("touchstart", onUser);
    return () => {
      window.removeEventListener("click", onUser);
      window.removeEventListener("touchstart", onUser);
    };
  }, [src]);

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
    // 取消静音后需要手动 resume 播放（某些浏览器要求）
    if (!next) v.play().catch(() => {});
  }

  if (failed && poster) {
    return (
      <div className="fixed inset-0 -z-10">
        <img src={poster} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#163330]/45" />
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#163330]">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* 半透明深色遮罩，让前景内容更清晰 */}
        <div className="absolute inset-0 bg-[#163330]/35" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#102b27]/25 via-transparent to-[#102b27]/55" />
      </div>

      {/* 声音开关：右下角，紧贴音乐播放器上方 */}
      <button
        onClick={toggleMute}
        className="fixed bottom-20 right-4 z-50 w-11 h-11 bg-white/90 text-primary rounded-full shadow-card-hover flex items-center justify-center hover:bg-white transition"
        title={muted ? "开启视频声音" : "静音视频"}
      >
        <SimpleIcon name={muted ? "volumeOff" : "volume"} className="h-5 w-5" />
      </button>
    </>
  );
}
