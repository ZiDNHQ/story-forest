import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MusicPlayer from "./components/MusicPlayer";
import Home from "./pages/Home";
import StoryDetail from "./pages/StoryDetail";
import TagResults from "./pages/TagResults";
import Recommend from "./pages/Recommend";
import Publish from "./pages/Publish";
import Profile from "./pages/Profile";
import AuthorProfile from "./pages/AuthorProfile";
import CodeHub from "./pages/CodeHub";
import TopicHub from "./pages/TopicHub";
import NovelHub from "./pages/NovelHub";
import Admin from "./pages/Admin";
import { useAuth } from "./services/auth";

const THEME_RIPPLE_DURATION = 600;

function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container mx-auto px-4 py-20 text-center text-neutral-400">验证权限...</div>;
  return user?.role === "admin" ? <Admin /> : <Navigate to="/" replace />;
}

export default function App() {
  const location = useLocation();
  const [nightMode, setNightMode] = useState(() => localStorage.getItem("story-forest-theme") === "night");
  const [themeRipple, setThemeRipple] = useState<{ x: number; y: number; radius: number; expanded: boolean } | null>(null);
  const rippleTimer = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = nightMode ? "night" : "day";
    localStorage.setItem("story-forest-theme", nightMode ? "night" : "day");
  }, [nightMode]);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-ripple-active", themeRipple !== null);
    document.documentElement.classList.toggle("theme-ripple-to-night", themeRipple !== null && !nightMode);
    document.documentElement.classList.toggle("theme-ripple-to-day", themeRipple !== null && nightMode);
    return () => document.documentElement.classList.remove("theme-ripple-active");
  }, [nightMode, themeRipple]);

  useEffect(() => () => {
    if (rippleTimer.current !== null) window.clearTimeout(rippleTimer.current);
  }, []);

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const { clientX: x, clientY: y } = event;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const revealingNight = !nightMode;

    if (!revealingNight) setNightMode(false);
    setThemeRipple({ x, y, radius, expanded: !revealingNight });

    window.requestAnimationFrame(() => {
      setThemeRipple((current) => current ? { ...current, expanded: revealingNight } : current);
    });

    if (rippleTimer.current !== null) window.clearTimeout(rippleTimer.current);
    rippleTimer.current = window.setTimeout(() => {
      setNightMode(revealingNight);
      setThemeRipple(null);
    }, THEME_RIPPLE_DURATION);
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      {themeRipple && (
        <div
          aria-hidden="true"
          className="theme-ripple"
          style={{
            clipPath: `circle(${themeRipple.expanded ? themeRipple.radius : 0}px at ${themeRipple.x}px ${themeRipple.y}px)`,
          } satisfies CSSProperties}
        />
      )}

      <div className="relative z-[2] flex flex-col min-h-screen">
        <Navbar nightMode={nightMode} onToggleTheme={toggleTheme} />
        <main className={`flex-1 ${location.pathname === "/" ? "" : "pt-16"}`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/novels" element={<NovelHub />} />
          </Routes>
        </main>
        <Footer />
      </div>

      <MusicPlayer />
    </div>
  );
}
