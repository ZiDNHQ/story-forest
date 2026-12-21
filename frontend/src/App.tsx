import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Navigate, Routes, Route } from "react-router-dom";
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
import ProfileLibrary from "./pages/ProfileLibrary";
import { useAuth } from "./services/auth";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container mx-auto px-4 py-20 text-center text-neutral-400">验证权限...</div>;
  return user?.role === "admin" ? <Admin /> : <Navigate to="/" replace />;
}

export default function App() {
  const [nightMode, setNightMode] = useState(() => localStorage.getItem("story-forest-theme") === "night");

  useEffect(() => {
    document.documentElement.dataset.theme = nightMode ? "night" : "day";
    localStorage.setItem("story-forest-theme", nightMode ? "night" : "day");
  }, [nightMode]);

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextNight = !nightMode;
    const root = document.documentElement;
    const applyTheme = () => {
      root.dataset.theme = nextNight ? "night" : "day";
      localStorage.setItem("story-forest-theme", nextNight ? "night" : "day");
      setNightMode(nextNight);
    };

    const startViewTransition = (document as ViewTransitionDocument).startViewTransition;
    if (!startViewTransition) {
      applyTheme();
      return;
    }

    const { clientX: x, clientY: y } = event;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--theme-ripple-x", `${x}px`);
    root.style.setProperty("--theme-ripple-y", `${y}px`);
    root.style.setProperty("--theme-ripple-radius", `${radius}px`);

    // 用视图过渡快照做圆形揭示：新主题在圆内展开，圆外保持旧主题，避免文字颜色与背景错位导致“字体消失”
    startViewTransition.call(document, () => {
      flushSync(applyTheme);
    });
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <Navbar nightMode={nightMode} onToggleTheme={toggleTheme} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/story/:slug" element={<StoryDetail />} />
          <Route path="/tag" element={<TagResults />} />
          <Route path="/recommend" element={<Recommend />} />
          <Route path="/novels" element={<NovelHub />} />
          <Route path="/publish" element={<Publish />} />
          <Route path="/publish/:slug" element={<Publish />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:mode" element={<ProfileLibrary />} />
          <Route path="/favorites" element={<ProfileLibrary mode="favorites" />} />
          <Route path="/history" element={<ProfileLibrary mode="history" />} />
          <Route path="/author/:id" element={<AuthorProfile />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="/code" element={<CodeHub />} />
          <Route path="/life" element={<TopicHub topic="life" />} />
          <Route path="/notes" element={<TopicHub topic="notes" />} />
        </Routes>
      </main>
      <Footer />

      <MusicPlayer />
    </div>
  );
}
