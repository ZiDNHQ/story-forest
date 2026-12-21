import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Stories, StoryListItem } from "../services/api";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";
import StoryMetrics from "../components/StoryMetrics";
import { contentCategories } from "../data/categories";
import SimpleIcon from "../components/SimpleIcon";

export default function Recommend() {
  const [items, setItems] = useState<StoryListItem[]>([]);
  const [ranking, setRanking] = useState<StoryListItem[]>([]);
  const [rankingCategory, setRankingCategory] = useState("全部");
  const [loading, setLoading] = useState(true);
  const [rankingLoading, setRankingLoading] = useState(true);

  useEffect(() => {
    Stories.list({ limit: 12 }).then((r) => setItems(r.items)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setRankingLoading(true);
    Stories.ranking(8, rankingCategory)
      .then((rank) => setRanking(rank.items))
      .finally(() => setRankingLoading(false));
  }, [rankingCategory]);

  return (
    <div className="container mx-auto px-4 pb-8 pt-28 md:pt-32">
      <h1 className="text-3xl font-bold text-primary mb-2">编辑推荐</h1>
      <p className="text-neutral-500 mb-8">精选优质故事，按热度与评分排序</p>
      <section className="ranking-panel mb-10 rounded-2xl bg-[#163330] p-5 md:p-6 text-white shadow-card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-bold">阅读排行榜</h2>
            <p className="text-sm text-white/65 mt-1">根据真实浏览量实时更新</p>
          </div>
          <SimpleIcon name="trophy" className="h-6 w-6 text-amber-300" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {["全部", ...contentCategories.map((category) => category.name)].map((category) => (
            <button
              key={category}
              onClick={() => setRankingCategory(category)}
              className={`ranking-tab shrink-0 rounded-full px-4 py-1.5 text-sm transition ${rankingCategory === category ? "ranking-tab-active bg-amber-400 text-[#263b35] font-semibold" : "bg-white/10 text-white/75 hover:bg-white/20"}`}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {rankingLoading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-xl bg-white/10 animate-pulse" />)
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
          {!rankingLoading && ranking.length === 0 && <div className="py-8 text-center text-white/60">这个分类暂时还没有上榜故事</div>}
        </div>
      </section>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <StoryCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((s, i) => (
            <div key={s.id} className="fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
              <StoryCard story={s} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
