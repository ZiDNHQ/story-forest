import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Assets, Auth, Profile as ProfileApi, MyProfile } from "../services/api";
import { useAuth } from "../services/auth";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

export default function Profile() {
  const { user, refresh } = useAuth();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;

      setUploading(true);
      setError("");
      try {
        try {
          const { url } = await Assets.upload(dataUrl, "avatar");
          await Auth.updateProfile({ avatar: url });
        } catch (uploadError: unknown) {
          const status = (uploadError as { response?: { status?: number } }).response?.status;
          if (status !== 503) throw uploadError;
          // Local development fallback until an S3-compatible provider is configured.
          await Auth.updateProfile({ avatar: dataUrl });
        }
        await refresh();
      } catch (err: unknown) {
        const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "头像上传失败";
        setError(message);
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  }

  if (!user) return <div className="container mx-auto px-4 pt-28 pb-20 text-center text-neutral-500">请先登录后查看个人主页</div>;
  if (error) return <div className="container mx-auto px-4 pt-28 pb-20 text-center text-red-500">{error}</div>;

  const author = profile?.author;
  return (
    <div className="container mx-auto px-4 pb-10 pt-28 md:pt-32">
      <section className="rounded-2xl bg-primary p-6 md:p-8 text-white shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative">
            <img src={user.avatar || author?.avatar || ""} alt={user.username} className="w-24 h-24 rounded-full object-cover ring-4 ring-white/20" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-2 -right-2 rounded-full border border-white/40 bg-white/10 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {uploading ? "上传中" : "上传头像"}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">{user.username}</h1>
            <p className="text-white/70 mt-2">{author?.intro || user.bio || "还没有作者简介"}</p>
          </div>
          <div className="flex flex-wrap gap-3 sm:ml-auto">
            <Link to="/profile/favorites" className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 transition hover:bg-white/20">
              <span className="block text-sm text-white/70">我的收藏</span>
              <span className="mt-1 block text-xl font-bold">{profile?.favorites.length ?? 0}</span>
            </Link>
            <Link to="/profile/history" className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 transition hover:bg-white/20">
              <span className="block text-sm text-white/70">浏览历史</span>
              <span className="mt-1 block text-xl font-bold">{profile?.history.length ?? 0}</span>
            </Link>
            <Link to="/profile/following" className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-left transition hover:bg-white/20">
              <span className="block text-sm text-white/70">关注作者</span>
              <span className="mt-1 block text-xl font-bold">{profile?.following.length ?? 0}</span>
            </Link>
            <Link to="/profile/followers" className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-left transition hover:bg-white/20">
              <span className="block text-sm text-white/70">我的粉丝</span>
              <span className="mt-1 block text-xl font-bold">{profile?.followers.length ?? 0}</span>
            </Link>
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
          {profile.stories.map((story) => <StoryCard key={story.id} story={story} hideCover editHref={`/publish/${story.slug}`} />)}
        </div>
      ) : (
        <div className="rounded-xl bg-white py-16 text-center text-neutral-500 shadow-card">你还没有发布故事，写下第一篇吧。</div>
      )}

    </div>
  );
}