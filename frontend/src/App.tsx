import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MusicPlayer from "./components/MusicPlayer";
import Home from "./pages/Home";
import StoryDetail from "./pages/StoryDetail";
import Category from "./pages/Category";
import Recommend from "./pages/Recommend";
import Publish from "./pages/Publish";
import Profile from "./pages/Profile";
import CodeHub from "./pages/CodeHub";
import TopicHub from "./pages/TopicHub";
import NovelHub from "./pages/NovelHub";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/story/:slug" element={<StoryDetail />} />
            <Route path="/category" element={<Category />} />
            <Route path="/recommend" element={<Recommend />} />
            <Route path="/publish" element={<Publish />} />
            <Route path="/profile" element={<Profile />} />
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
