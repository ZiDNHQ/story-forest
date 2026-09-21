import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Stories, StoryListItem } from "../services/api";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

export default function Category() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cat = searchParams.get("cat") || "全部";
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [items, setItems] = useState<StoryListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    Stories.categories().then((r) => setCategories(r.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    Stories.list({ category: cat, limit: 12 })
      .then((r) => {
        setItems(r.items);
        setPages(r.pages);
      })
      .finally(() => setLoading(false));
  }, [cat]);

  function loadMore() {
    const next = page + 1;
    Stories.list({ category: cat, page: next, limit: 12 }).then((r) => {
      setItems((prev) => [...prev, ...r.items]);
      setPage(next);
    });
  }

  function selectCategory(name: string) {
    setSearchParams(name === "全部" ? {} : { cat: name });
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-primary mb-6">故事分类</h1>

      {/* 分类筛选条 */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => selectCategory("全部")}
          className={`px-4 py-1.5 rounded-full text-sm transition ${cat === "全部" ? "bg-secondary text-white" : "bg-white text-neutral-600 hover:bg-neutral-100"}`}
        >
          全部
        </button>
        {categories.map((c) => (
          <button
            key={c.name}
            onClick={() => selectCategory(c.name)}
            className={`px-4 py-1.5 rounded-full text-sm transition ${cat === c.name ? "bg-secondary text-white" : "bg-white text-neutral-600 hover:bg-neutral-100"}`}
          >
            {c.name} ({c.count})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <StoryCardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center text-neutral-400 py-20">该分类下暂无故事</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((s, i) => (
              <div key={s.id} className="fade-in-up" style={{ animationDelay: `${i * 0.06}s` }}>
                <StoryCard story={s} />
              </div>
            ))}
          </div>
          {page < pages && (
            <div className="text-center mt-10">
              <button onClick={loadMore} className="px-6 py-2 border border-secondary text-secondary rounded-full hover:bg-secondary/5">
                加载更多
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
