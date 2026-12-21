import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MyProfile, Profile as ProfileApi } from "../services/api";
import { useAuth } from "../services/auth";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

type TabKey = "favorites" | "history" | "following" | "followers";

const TABS: { key: TabKey; label: string }[] = [
  { key: "favorites", label: "我的收藏" },
  { key: "history", label: "浏览历史" },
  { key: "following", label: "关注作者" },
  { key: "followers", label: "我的粉丝" },
];

function isTabKey(value: string | undefined): value is TabKey {
  return value === "favorites" || value === "history" || value === "following" || value === "followers";
}

export default function ProfileLibrary({ mode }: { mode?: TabKey }) {
  const { user } = useAuth();
  const { mode: routeMode } = useParams<{ mode?: string }>();
  const activeTab: TabKey = mode ?? (isTabKey(routeMode) ? routeMode : "favorites");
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
      .catch((err: { response?: { data?: { error?: string } } }) => setError(err.response?.data?.error || "内容加载失败"))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="container mx-auto px-4 pb-20 pt-28 text-center text-neutral-500">请先登录后查看</div>;
  if (error) return <div className="container mx-auto px-4 pb-20 pt-28 text-center text-red-500">{error}</div>;

  const counts: Record<TabKey, number> = {
    favorites: profile?.favorites.length ?? 0,
    history: profile?.history.length ?? 0,
    following: profile?.following.length ?? 0,
    followers: profile?.followers.length ?? 0,
  };
  const activeLabel = TABS.find((tab) => tab.key === activeTab)?.label ?? "";
  const isStoryTab = activeTab === "favorites" || activeTab === "history";
  const stories = activeTab === "favorites" ? profile?.favorites ?? [] : activeTab === "history" ? profile?.history ?? [] : [];

  return (
    <div className="min-h-screen">
      <section className="bg-white pt-28 shadow-sm md:pt-32">
        <div className="container mx-auto px-4 py-7">
          <Link to="/profile" className="text-sm text-secondary hover:underline">个人主页</Link>
          <h1 className="mt-1 text-3xl font-bold text-primary">{activeLabel}</h1>
          <p className="mt-2 text-sm text-neutral-500">共 {counts[activeTab]} 条记录</p>
          <nav className="mt-5 flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <Link
                key={tab.key}
                to={`/profile/${tab.key}`}
                className={`rounded-full px-4 py-2 text-sm transition ${activeTab === tab.key ? "bg-secondary text-white font-semibold" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}
              >
                {tab.label}（{counts[tab.key]}）
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <div className="container mx-auto px-4 pb-10 pt-8">
        {loading ? (
          isStoryTab ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <StoryCardSkeleton key={i} />)}</div>
          ) : (
            <div className="py-16 text-center text-neutral-500">正在加载...</div>
          )
        ) : isStoryTab ? (
          stories.length ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <div key={story.id}>
                  <StoryCard story={story} />
                  {activeTab === "history" && <p className="px-1 pt-2 text-xs text-neutral-400">最近浏览：{new Date((story as MyProfile["history"][number]).lastViewedAt).toLocaleString("zh-CN")}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-white py-16 text-center text-neutral-500 shadow-card">{activeTab === "favorites" ? "还没有收藏故事。" : "还没有浏览历史。"}</div>
          )
        ) : activeTab === "following" ? (
          <div className="space-y-3">
            {profile?.following.length ? profile.following.map((item) => (
              <Link key={item.id} to={`/author/${item.id}`} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
                <img src={item.avatar || ""} alt={item.name} className="h-14 w-14 rounded-full bg-neutral-100 object-cover" />
                <span className="min-w-0 flex-1"><strong className="block truncate text-lg text-primary">{item.name}</strong><span className="mt-1 block truncate text-sm text-neutral-500">{item.intro || "这位作者还没有留下简介。"}</span></span>
                <span className="text-xl text-secondary">›</span>
              </Link>
            )) : <div className="rounded-xl bg-white p-12 text-center text-neutral-500 shadow-card">还没有关注作者。</div>}
          </div>
        ) : (
          <div className="space-y-3">
            {profile?.followers.length ? profile.followers.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-card">
                <img src={item.avatar || ""} alt={item.username} className="h-14 w-14 rounded-full bg-neutral-100 object-cover" />
                <strong className="text-lg text-primary">{item.username}</strong>
              </div>
            )) : <div className="rounded-xl bg-white p-12 text-center text-neutral-500 shadow-card">暂时还没有粉丝。</div>}
          </div>
        )}
      </div>
    </div>
  );
}
