import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Profile as ProfileApi, MyProfile } from "../services/api";
import { useAuth } from "../services/auth";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    ProfileApi.mine()
      .then(setProfile)
      .catch((err: { response?: { data?: { error?: string } } }) => setError(err.response?.data?.error || "主页加载失败"))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">请先登录后查看个人主页</div>;
  if (error) return <div className="container mx-auto px-4 py-20 text-center text-red-500">{error}</div>;

  const author = profile?.author;
  return (
    <div className="container mx-auto px-4 py-10">
      <section className="rounded-2xl bg-primary p-6 md:p-8 text-white shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img src={user.avatar || author?.avatar || ""} alt={user.username} className="w-24 h-24 rounded-full object-cover ring-4 ring-white/20" />
          <div>
            <h1 className="text-3xl font-bold">{user.username}</h1>
            <p className="text-white/70 mt-2">{author?.intro || user.bio || "还没有作者简介"}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-5 border-t border-white/15">
          <div><div className="text-2xl font-bold">{profile?.stories.length ?? 0}</div><div className="text-sm text-white/65">已发布故事</div></div>
          <div><div className="text-2xl font-bold">{(profile?.totalViews ?? 0).toLocaleString()}</div><div className="text-sm text-white/65">总浏览量</div></div>
          <div><div className="text-2xl font-bold">{author?.rating ? author.rating.toFixed(1) : "-"}</div><div className="text-sm text-white/65">作者评分</div></div>
        </div>
      </section>

      <div className="flex items-center justify-between mt-10 mb-5">
        <div>
          <h2 className="text-2xl font-bold text-primary">我发布的故事</h2>
          <p className="text-sm text-neutral-500 mt-1">每篇文章的浏览量会随阅读实时更新</p>
        </div>
        <Link to="/publish" className="rounded-full bg-secondary px-4 py-2 text-sm text-white hover:bg-secondary/90">发布故事</Link>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({ length: 3 }).map((_, i) => <StoryCardSkeleton key={i} />)}</div>
      ) : profile?.stories.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profile.stories.map((story) => <div key={story.id} className="relative"><StoryCard story={story} /><div className="absolute bottom-4 right-4 rounded-full bg-white/90 px-2 py-1 text-xs text-neutral-600 shadow">👁️ {story.views.toLocaleString()}</div></div>)}
        </div>
      ) : (
        <div className="rounded-xl bg-white py-16 text-center text-neutral-500 shadow-card">你还没有发布故事，写下第一篇吧。</div>
      )}
    </div>
  );
}