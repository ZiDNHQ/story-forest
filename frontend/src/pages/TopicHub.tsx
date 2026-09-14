import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";
import { Stories, StoryListItem } from "../services/api";
import { contentCategories } from "../data/categories";

type Topic = "life" | "notes";

export default function TopicHub({ topic }: { topic: Topic }) {
  const isNotes = topic === "notes";
  const categories = useMemo(
    () => contentCategories.filter((category) => category.group === "生活与成长" && (isNotes ? category.name === "随心随笔" : category.name !== "随心随笔")),
    [isNotes]
  );
  const [activeCategory, setActiveCategory] = useState("全部");
  const [items, setItems] = useState<StoryListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const names = activeCategory === "全部" ? categories.map((category) => category.name) : [activeCategory];
    Promise.all(names.map((category) => Stories.list({ category, limit: 12 })))
      .then((results) => {
        const unique = new Map<number, StoryListItem>();
        results.flatMap((result) => result.items).forEach((story) => unique.set(story.id, story));
        setItems([...unique.values()].sort((a, b) => b.views - a.views));
      })
      .finally(() => setLoading(false));
  }, [activeCategory, categories]);

  const title = isNotes ? "随心随笔" : "生活专区";
  const description = isNotes ? "记录此刻的想法、心情和那些值得留下的片段。" : "分享生活里的风景、味道、学习和成长，让每一种人生都被看见。";
  const publishCategory = isNotes ? "随心随笔" : "生活日常";

  return (
    <div className="min-h-screen bg-[#f3f6f5]">
      <section className="bg-[#6a4c3b] text-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="text-sm tracking-[0.22em] text-amber-200 mb-4">STORY FOREST · {isNotes ? "FREE NOTES" : "LIFE STORIES"}</div>
            <h1 className="text-4xl md:text-5xl font-bold">{title}</h1>
            <p className="mt-4 text-white/78 text-lg leading-8">{description}</p>
            <Link to={`/publish?category=${encodeURIComponent(publishCategory)}`} className="mt-7 inline-flex rounded-full bg-amber-400 px-6 py-3 font-semibold text-[#3d3028] hover:bg-amber-300 transition">{isNotes ? "写下随笔" : "分享生活"}</Link>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {["全部", ...categories.map((category) => category.name)].map((category) => (
            <button key={category} onClick={() => setActiveCategory(category)} className={`rounded-full px-4 py-2 text-sm transition ${activeCategory === category ? "bg-secondary text-white" : "bg-white text-neutral-600 hover:bg-neutral-100"}`}>
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({ length: 6 }).map((_, index) => <StoryCardSkeleton key={index} />)}</div>
        ) : items.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{items.map((story) => <StoryCard key={story.id} story={story} />)}</div>
        ) : (
          <div className="rounded-2xl bg-white py-20 text-center shadow-card">
            <div className="text-4xl mb-3">{isNotes ? "✍️" : "☕"}</div>
            <h2 className="text-xl font-bold text-primary">这里还没有内容</h2>
            <p className="text-neutral-500 mt-2">成为第一个分享这段经历的人吧。</p>
            <Link to={`/publish?category=${encodeURIComponent(publishCategory)}`} className="inline-block mt-5 text-secondary hover:underline">开始发布 →</Link>
          </div>
        )}
      </main>
    </div>
  );
}
