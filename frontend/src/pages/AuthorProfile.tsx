import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Stories, StoryListItem, Author } from "../services/api";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

export default function AuthorProfile() {
  const { id } = useParams();
  const [author, setAuthor] = useState<Author | null>(null);
  const [stories, setStories] = useState<StoryListItem[]>([]);
  const [totalViews, setTotalViews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const authorId = Number(id);
    if (!Number.isFinite(authorId) || authorId <= 0) {
      setError("作者不存在");
      setLoading(false);
      return;
    }

    Stories.authorProfile(authorId)
      .then((data) => {
        setAuthor(data.author);
        setStories(data.stories);
        setTotalViews(data.totalViews);
      })
      .catch((err: { response?: { data?: { error?: string } } }) => {
        setError(err.response?.data?.error || "作者主页加载失败");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="author-profile-page min-h-screen">
        <div className="container mx-auto px-4 pt-24 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <StoryCardSkeleton key={i} />)}
        </div>
        </div>
      </div>
    );
  }

  if (error || !author) {
    return <div className="author-profile-page min-h-screen"><div className="container mx-auto px-4 pt-24 pb-20 text-center text-red-500">{error || "作者不存在"}</div></div>;
  }

  return (
    <div className="author-profile-page min-h-screen">
      <div className="container mx-auto px-4 pt-24 pb-10">
      <section className="rounded-2xl bg-primary p-6 md:p-8 text-white shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img src={author.avatar || ""} alt={author.name} className="w-24 h-24 rounded-full object-cover ring-4 ring-white/20" />
          <div>
            <h1 className="text-3xl font-bold">{author.name}</h1>
            <p className="text-white/70 mt-2">{author.intro || "这位作者还没有留下简介。"}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-5 border-t border-white/15">
          <div><div className="text-2xl font-bold">{stories.length}</div><div className="text-sm text-white/65">已发布作品</div></div>
          <div><div className="text-2xl font-bold">{totalViews.toLocaleString()}</div><div className="text-sm text-white/65">总浏览量</div></div>
          <div><div className="text-2xl font-bold">{author.rating ? author.rating.toFixed(1) : "-"}</div><div className="text-sm text-white/65">作者评分</div></div>
        </div>
      </section>

      <div className="mt-10 mb-5">
        <h2 className="text-2xl font-bold text-primary">作品列表</h2>
      </div>

      {stories.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white py-16 text-center text-neutral-500 shadow-card">该作者还没有发布作品。</div>
      )}

      <div className="mt-8 text-center">
        <Link to="/" className="text-secondary hover:underline">返回首页</Link>
      </div>
      </div>
    </div>
  );
}
