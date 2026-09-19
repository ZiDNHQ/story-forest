import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";
import { Stories, StoryListItem } from "../services/api";
import { contentCategories } from "../data/categories";
import StorySortBar, { StorySortMode } from "../components/StorySortBar";

const codeCategories = contentCategories.filter((category) => category.group === "软件与代码");

export default function CodeHub() {
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get("cat");
  const initialCategory = codeCategories.some((category) => category.name === requestedCategory) ? requestedCategory! : "全部";
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [items, setItems] = useState<StoryListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [sortMode, setSortMode] = useState<StorySortMode>("综合");

  const sortParam = sortMode === "更新" ? "updated" : sortMode === "浏览" ? "views" : sortMode === "点赞" ? "favorites" : sortMode === "评论" ? "comments" : undefined;

  useEffect(() => {
    const nextCategory = codeCategories.some((category) => category.name === requestedCategory) ? requestedCategory! : "全部";
    setActiveCategory(nextCategory);
  }, [requestedCategory]);

  useEffect(() => {
    setLoading(true);
    setError("");
    const categories = activeCategory === "全部" ? codeCategories.map((category) => category.name) : [activeCategory];
    Promise.all(categories.map((category) => Stories.list({ category, limit: 50, sort: sortParam })))
      .then((results) => {
        const unique = new Map<number, StoryListItem>();
        results.flatMap((result) => result.items).forEach((story) => unique.set(story.id, story));
        setItems([...unique.values()]);
      })
      .catch(() => { setItems([]); setError("代码内容加载失败"); })
      .finally(() => setLoading(false));
  }, [activeCategory, sortParam, retryKey]);

  return (
    <div className="min-h-screen bg-[#f3f6f5]">
      <section className="bg-[#163330] text-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="text-sm tracking-[0.22em] text-amber-200 mb-4">CODE COMMUNITY</div>
            <h1 className="text-4xl md:text-5xl font-bold">代码专区</h1>
            <p className="mt-4 text-white/75 text-lg leading-8">分享你的代码、工具和项目经验，找到一起讨论、一起改进的伙伴。</p>
            <Link to="/publish?category=前端开发" className="mt-7 inline-flex rounded-full bg-amber-400 px-6 py-3 font-semibold text-[#263b35] hover:bg-amber-300 transition">发布我的代码</Link>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        <StorySortBar value={sortMode} onChange={setSortMode} />
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => <StoryCardSkeleton key={index} />)}
          </div>
        ) : error ? (
          <div className="py-20 text-center"><p className="text-red-500">{error}</p><button onClick={() => setRetryKey((current) => current + 1)} className="mt-4 text-secondary hover:underline">重新加载</button></div>
        ) : items.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((story) => <StoryCard key={story.id} story={story} />)}
          </div>
        ) : (
          <div className="rounded-2xl bg-white py-20 text-center shadow-card">
            <div className="text-4xl mb-3">⌘</div>
            <h2 className="text-xl font-bold text-primary">还没有代码作品</h2>
            <p className="text-neutral-500 mt-2">成为第一个分享代码和项目经验的人吧。</p>
            <Link to="/publish?category=前端开发" className="inline-block mt-5 text-secondary hover:underline">开始发布</Link>
          </div>
        )}
      </main>
    </div>
  );
}
