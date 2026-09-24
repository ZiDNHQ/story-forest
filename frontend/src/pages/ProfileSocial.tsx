import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Profile as ProfileApi, MyProfile } from "../services/api";
import { useAuth } from "../services/auth";

export default function ProfileSocial() {
  const { user } = useAuth();
  const { mode } = useParams<{ mode: "following" | "followers" }>();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isFollowing = mode === "following";

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    ProfileApi.mine()
      .then(setProfile)
      .catch((err: { response?: { data?: { error?: string } } }) => setError(err.response?.data?.error || "列表加载失败"))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="container mx-auto px-4 pt-28 pb-20 text-center text-neutral-500">请先登录后查看</div>;
  if (loading) return <div className="container mx-auto px-4 pt-28 pb-20 text-center text-neutral-500">正在加载...</div>;
  if (error) return <div className="container mx-auto px-4 pt-28 pb-20 text-center text-red-500">{error}</div>;

  return (
    <div className="container mx-auto max-w-3xl px-4 pb-16 pt-28 md:pt-32">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <Link to="/profile" className="text-sm text-secondary hover:underline">返回个人主页</Link>
          <h1 className="mt-3 text-3xl font-bold text-primary">{isFollowing ? "我关注的作者" : "我的粉丝"}</h1>
          <p className="mt-2 text-sm text-neutral-500">{isFollowing ? `共关注 ${profile?.following.length ?? 0} 位作者` : `共拥有 ${profile?.followers.length ?? 0} 位粉丝`}</p>
        </div>
      </div>

      <div className="space-y-3">
        {isFollowing ? (
          profile?.following.length ? profile.following.map((item) => (
            <Link key={item.id} to={`/author/${item.id}`} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
              <img src={item.avatar || ""} alt={item.name} className="h-14 w-14 rounded-full bg-neutral-100 object-cover" />
              <span className="min-w-0 flex-1"><strong className="block truncate text-lg text-primary">{item.name}</strong><span className="mt-1 block truncate text-sm text-neutral-500">{item.intro || "这位作者还没有留下简介。"}</span></span>
              <span className="text-xl text-secondary">›</span>
            </Link>
          )) : <div className="rounded-xl bg-white p-12 text-center text-neutral-500 shadow-card">还没有关注作者。</div>
        ) : (
          profile?.followers.length ? profile.followers.map((item) => (
            <div key={item.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-card">
              <img src={item.avatar || ""} alt={item.username} className="h-14 w-14 rounded-full bg-neutral-100 object-cover" />
              <strong className="text-lg text-primary">{item.username}</strong>
            </div>
          )) : <div className="rounded-xl bg-white p-12 text-center text-neutral-500 shadow-card">暂时还没有粉丝。</div>
        )}
      </div>
    </div>
  );
}