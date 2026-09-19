import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Stories, StoryListItem } from "../services/api";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";

export default function TagResults() {
  const [searchParams] = useSearchParams();
  const tag = searchParams.get("tag")?.trim() || "";
  const [items, setItems] = useState<StoryListItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!tag) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    setPage(1);
    Stories.list({ tag, limit: 12 })
      .then((result) => {
        setItems(result.items);
        setPages(result.pages);
      })
      .catch(() => {
        setItems([]);
        setError("标签内容加载失败，请确认后端服务已经启动");
      })
      .finally(() => setLoading(false));
  }, [tag]);

  function loadMore() {
    const nextPage = page + 1;
    Stories.list({ tag, page: nextPage, limit: 12 }).then((result) => {
      setItems((current) => [...current, ...result.items]);
      setPage(nextPage);
    });
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-secondary mb-1">标签筛选</p>
          <h1 className="text-3xl font-bold text-primary">{tag || "未指定标签"}</h1>
        </div>
        <Link to="/" className="text-sm text-neutral-500 hover:text-secondary">返回首页</Link>
      </div>

      {!tag ? (
        <div className="py-20 text-center text-neutral-400">没有指定标签</div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => <StoryCardSkeleton key={index} />)}
        </div>
      ) : error ? (
        <div className="py-20 text-center text-red-500">{error}</div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center text-neutral-400">暂时没有带“{tag}”标签的内容</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((story) => <StoryCard key={story.id} story={story} />)}
          </div>
          {page < pages && (
            <div className="text-center mt-10">
              <button onClick={loadMore} className="px-6 py-2 border border-secondary text-secondary rounded-full hover:bg-secondary/5">加载更多</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
