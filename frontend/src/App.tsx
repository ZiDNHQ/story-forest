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
import { useAuth } from "./services/auth";

function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container mx-auto px-4 py-20 text-center text-neutral-400">验证权限...</div>;
  return user?.role === "admin" ? <Admin /> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/story/:slug" element={<StoryDetail />} />
            <Route path="/tag" element={<TagResults />} />
            <Route path="/recommend" element={<Recommend />} />
            <Route path="/publish" element={<Publish />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/author/:id" element={<AuthorProfile />} />
            <Route path="/admin" element={<AdminRoute />} />
            <Route path="/code" element={<CodeHub />} />
            <Route path="/life" element={<TopicHub topic="life" />} />
            <Route path="/notes" element={<TopicHub topic="notes" />} />
            <Route path="/novels" element={<NovelHub />} />
          </Routes>
        </main>
        <Footer />
      </div>

      <MusicPlayer />
    </div>
  );
}
