import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";
import { Stories, StoryListItem } from "../services/api";
import { contentCategories } from "../data/categories";
import StoryMetrics from "../components/StoryMetrics";
import SimpleIcon from "../components/SimpleIcon";

const novelCategories = contentCategories.filter((category) => category.group === "小说阅读");

export default function NovelHub() {
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get("cat");
  const initialCategory = novelCategories.some((category) => category.name === requestedCategory) ? requestedCategory! : "全部";
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [items, setItems] = useState<StoryListItem[]>([]);
  const [ranking, setRanking] = useState<StoryListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [rankingLoading, setRankingLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setRankingLoading(true);
    const categories = activeCategory === "全部" ? novelCategories.map((category) => category.name) : [activeCategory];
    Promise.all([
      Promise.all(categories.map((category) => Stories.list({ category, limit: 12 }))),
      Stories.ranking(8, activeCategory === "全部" ? undefined : activeCategory),
    ])
      .then(([results, rankingData]) => {
        const unique = new Map<number, StoryListItem>();
        results.flatMap((result) => result.items).forEach((story) => unique.set(story.id, story));
        setItems([...unique.values()].sort((a, b) => b.views - a.views));
        setRanking(rankingData.items.filter((story) => novelCategories.some((category) => category.name === story.category)));
      })
      .finally(() => {
        setLoading(false);
        setRankingLoading(false);
      });
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-[#f3f6f5]">
      <section className="bg-[#263b35] text-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="text-sm tracking-[0.22em] text-amber-200 mb-4">NOVEL WORLD</div>
            <h1 className="text-4xl md:text-5xl font-bold">小说专区</h1>
            <p className="mt-4 text-white/75 text-lg leading-8">找到属于你的下一段故事。</p>
            <Link to="/publish?category=科幻" className="mt-7 inline-flex rounded-full bg-amber-400 px-6 py-3 font-semibold text-[#263b35] hover:bg-amber-300 transition">发布小说</Link>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {["全部", ...novelCategories.map((category) => category.name)].map((category) => (
            <button key={category} onClick={() => setActiveCategory(category)} className={`rounded-full px-4 py-2 text-sm transition ${activeCategory === category ? "bg-secondary text-white" : "bg-white text-neutral-600 hover:bg-neutral-100"}`}>
              {category}
            </button>
          ))}
        </div>

        <section className="ranking-panel mb-10 rounded-2xl bg-[#263b35] p-5 md:p-6 text-white shadow-card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl md:text-2xl font-bold">小说阅读排行榜</h2>
              <p className="text-sm text-white/65 mt-1">只统计小说专区的真实阅读量</p>
            </div>
            <SimpleIcon name="book" className="h-6 w-6 text-white/75" />
          </div>
          <div className="space-y-2">
            {rankingLoading
              ? Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-16 rounded-xl bg-white/10 animate-pulse" />)
              : ranking.map((story, index) => (
                  <Link key={story.id} to={`/story/${story.slug}`} className="ranking-row flex items-center gap-4 rounded-xl bg-white/10 p-3 hover:bg-white/20 transition">
                    <span className={`ranking-badge w-9 h-9 shrink-0 rounded-full flex items-center justify-center font-bold ${index < 3 ? "ranking-badge-top bg-amber-400 text-[#263b35]" : "bg-white/15 text-white/75"}`}>{index + 1}</span>
                    <img src={story.coverImage} alt="" className="w-14 h-10 shrink-0 rounded object-cover" />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{story.title}</div>
                      <div className="text-xs text-white/60 mt-1">{story.category} · {story.author.name}</div>
                    </div>
                    <StoryMetrics views={story.views} className="ml-auto shrink-0 text-xs" light />
                  </Link>
                ))}
            {!rankingLoading && ranking.length === 0 && <div className="py-8 text-center text-white/60">当前分类还没有小说上榜</div>}
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({ length: 6 }).map((_, index) => <StoryCardSkeleton key={index} />)}</div>
        ) : items.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{items.map((story) => <StoryCard key={story.id} story={story} />)}</div>
        ) : (
          <div className="rounded-2xl bg-white py-20 text-center shadow-card">
            <SimpleIcon name="book" className="mx-auto mb-3 h-9 w-9 text-secondary" />
            <h2 className="text-xl font-bold text-primary">这个小说分类还没有作品</h2>
            <p className="text-neutral-500 mt-2">写下你的第一篇小说吧。</p>
            <Link to="/publish?category=科幻" className="inline-block mt-5 text-secondary hover:underline">开始创作</Link>
          </div>
        )}
      </main>
    </div>
  );
}
