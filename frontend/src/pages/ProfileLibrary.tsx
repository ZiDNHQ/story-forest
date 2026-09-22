import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MyProfile, Profile as ProfileApi } from "../services/api";
import { useAuth } from "../services/auth";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

export default function ProfileLibrary({ mode }: { mode: "favorites" | "history" }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isFavorites = mode === "favorites";
  const title = isFavorites ? "我的收藏" : "浏览历史";

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    ProfileApi.mine()
      .then(setProfile)
      .catch((err: { response?: { data?: { error?: string } } }) => setError(err.response?.data?.error || "内容加载失败"))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="container mx-auto px-4 pb-20 pt-28 text-center text-neutral-500">请先登录后查看{title}</div>;
  if (error) return <div className="container mx-auto px-4 pb-20 pt-28 text-center text-red-500">{error}</div>;

  const stories = isFavorites ? profile?.favorites ?? [] : profile?.history ?? [];
  return (
    <div className="min-h-screen">
      <section className="bg-white pt-28 shadow-sm md:pt-32">
        <div className="container mx-auto px-4 py-7">
          <Link to="/profile" className="text-sm text-secondary hover:underline">个人主页</Link>
          <h1 className="mt-1 text-3xl font-bold text-primary">{title}</h1>
          <p className="mt-2 text-sm text-neutral-500">共 {stories.length} 条记录</p>
        </div>
      </section>
      <div className="container mx-auto px-4 pb-10 pt-8">
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <StoryCardSkeleton key={i} />)}</div>
      ) : stories.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((story) => (
            <div key={story.id}>
              <StoryCard story={story} />
              {!isFavorites && <p className="px-1 pt-2 text-xs text-neutral-400">最近浏览：{new Date((story as MyProfile["history"][number]).lastViewedAt).toLocaleString("zh-CN")}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white py-16 text-center text-neutral-500 shadow-card">{isFavorites ? "还没有收藏故事。" : "还没有浏览历史。"}</div>
      )}
      </div>
    </div>
  );
}