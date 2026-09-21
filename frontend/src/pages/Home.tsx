import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Stories, StoryListItem, Author, Announcement, Announcements } from "../services/api";
import StoryCard from "../components/StoryCard";
import StoryCardSkeleton from "../components/StoryCardSkeleton";
import StoryMetrics from "../components/StoryMetrics";
import { contentCategories } from "../data/categories";
import SimpleIcon from "../components/SimpleIcon";

const homeSections = [
  { key: "code", title: "代码专区", description: "代码、工具与开源项目", path: "/code", categories: ["前端开发", "后端开发", "实用软件", "开源项目"] },
  { key: "life", title: "生活专区", description: "旅行、美食、学习与成长", path: "/life", categories: ["生活日常", "旅行见闻", "美食记录", "学习笔记", "职业经验"] },
  { key: "notes", title: "随心随笔", description: "记录此刻的想法与片段", path: "/notes", categories: ["随心随笔"] },
];

export default function Home() {
  const [featured, setFeatured] = useState<StoryListItem[]>([]);
  const [latest, setLatest] = useState<StoryListItem[]>([]);
  const [ranking, setRanking] = useState<StoryListItem[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [sectionStories, setSectionStories] = useState<Record<string, StoryListItem[]>>({});
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [visibleCount, setVisibleCount] = useState(15);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subEmail, setSubEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [announcementTab, setAnnouncementTab] = useState<"recent" | "popular" | "favorite">("recent");

  useEffect(() => {
    const sectionRequests = homeSections.map(async (section) => {
      const results = await Promise.all(section.categories.map((category) => Stories.list({ category, limit: 6 })));
      const unique = new Map<number, StoryListItem>();
      results.flatMap((result) => result.items).forEach((story) => unique.set(story.id, story));
      return [section.key, [...unique.values()].sort((a, b) => b.views - a.views).slice(0, 3)] as const;
    });
    Promise.all([Stories.list({ limit: 15 }), Stories.authors(), Stories.ranking(8), Announcements.list(), Promise.all(sectionRequests)])
      .then(([data, authorData, rankingData, announcementData, sections]) => {
        setFeatured(data.items.filter((s) => s.featured));
        setLatest(data.items);
        setPage(data.page);
        setPages(data.pages);
        setVisibleCount(Math.min(15, data.items.length));
        setAuthors(authorData.authors);
        setRanking(rankingData.items);
        setAnnouncements(announcementData.items);
        setSectionStories(Object.fromEntries(sections));
      })
      .catch((e) => setError(e.message || "加载失败"))
      .finally(() => setLoading(false));
  }, []);

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!subEmail.trim()) return;
    // 前端模拟订阅（未来可接后端 /api/subscribe）
    setSubscribed(true);
    setSubEmail("");
  }

  const announcementItems = useMemo(() => {
    const all = [...latest];
    if (announcementTab === "popular") {
      return all.sort((a, b) => b.views - a.views).slice(0, visibleCount);
    }
    if (announcementTab === "favorite") {
      return all.sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount).slice(0, visibleCount);
    }
    return all.slice(0, visibleCount);
  }, [announcementTab, latest, visibleCount]);

  async function handleLoadMore() {
    if (loadingMore || page >= pages) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await Stories.list({ page: nextPage, limit: 15 });
      setLatest((prev) => [...prev, ...data.items]);
      setPage(data.page);
      setPages(data.pages);
      setVisibleCount((prev) => prev + data.items.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载更多失败");
    } finally {
      setLoadingMore(false);
    }
  }

  if (error) return <div className="container mx-auto px-4 py-20 text-center text-red-500">{error}</div>;

  return (
    <div className="page-surface">
      {/* Hero */}
      <section className="relative min-h-[480px] md:min-h-[600px] overflow-hidden">
        <video
          src={import.meta.env.VITE_HERO_VIDEO_URL || "/videos/bg.mp4"}
          poster={import.meta.env.VITE_HERO_VIDEO_POSTER || "/images/主.jpg"}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="背景视频"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-gradient" />
        <div className="absolute inset-0 hero-glow" />
        <div className="relative container mx-auto px-4 min-h-[480px] md:min-h-[600px] flex items-center text-white">
          <div className="max-w-2xl pt-8 md:pt-12">
          <div className="mb-5 flex items-center gap-4 text-sm sm:text-base text-amber-200/90 fade-in">
            <span className="tracking-[0.28em] uppercase">STORY FOREST</span>
            <span className="inline-block h-2 w-2 rounded-full bg-amber-200/80" />
            <span className="tracking-[0.22em] uppercase">READ SLOWLY</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-4 fade-in">这里有属于你的故事</h1>
          <p className="text-base sm:text-lg md:text-xl text-white/88 max-w-xl mb-8 fade-in" style={{ animationDelay: "0.15s" }}>
            晓风吹，羽翼飞，少年少年，你何时归？
          </p>
          <div className="flex flex-wrap gap-3 fade-in" style={{ animationDelay: "0.3s" }}>
            <Link to="/novels" className="px-6 py-3 min-h-12 inline-flex items-center bg-amber-400 text-[#263b35] font-semibold rounded-full shadow-lg shadow-black/15 hover:bg-amber-300 transition">
              开始浏览
            </Link>
            <Link to="/recommend" className="px-6 py-3 min-h-12 inline-flex items-center border border-white/65 text-white rounded-full hover:bg-white/10 transition">
              查看推荐
            </Link>
          </div>
          </div>
        </div>
      </section>

      {/* 门户快捷入口 */}
      <section className="relative z-10 -mt-7 pb-4">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-3">
            {contentCategories.filter((category) => category.group === "小说阅读").map((category) => (
              <Link
                key={category.name}
                to={`/novels?cat=${encodeURIComponent(category.name)}`}
                className="group flex items-center gap-3 rounded-lg bg-white/95 p-3 md:p-4 shadow-card hover:-translate-y-1 hover:shadow-card-hover transition"
              >
                <span className="portal-category-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-lg">
                  <SimpleIcon name={category.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-primary group-hover:text-secondary">{category.name}</span>
                  <span className="block text-xs text-neutral-400">{category.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 公告条 */}
      <section className="pb-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 rounded-lg bg-[#e5f1fa] px-4 py-2.5 text-sm text-secondary">
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-white">公告</span>
            <span className="truncate">{announcements[0]?.content || "欢迎来到这里，发现新故事，也欢迎登录后分享你的作品。"}</span>
            <Link to="/publish" className="ml-auto shrink-0 text-xs hover:underline">立即发布</Link>
          </div>
        </div>
      </section>

      {/* 门户动态列表 */}
      <section className="recent-updates-section pb-4">
        <div className="container mx-auto px-4">
          <div className="rounded-xl bg-white/90 p-3 md:p-4 shadow-card">
            <div className="flex items-center gap-4 pb-2">
              {[
                { key: "recent" as const, label: "最近更新" },
                { key: "popular" as const, label: "热门推荐" },
                { key: "favorite" as const, label: "猜你喜欢" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setAnnouncementTab(tab.key)}
                  className={`relative pb-1.5 text-sm md:text-base transition ${announcementTab === tab.key ? "font-semibold text-pink-500" : "text-neutral-500 hover:text-primary"}`}
                >
                  {tab.label}
                  {announcementTab === tab.key && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-pink-400" />}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4">
              {loading
                ? Array.from({ length: 15 }).map((_, index) => <div key={index} className="my-3 h-5 rounded skeleton" />)
                : announcementItems.map((story, index) => (
                    <Link key={story.id} to={`/story/${story.slug}`} className="group flex min-w-0 items-center gap-2 py-2 text-sm text-neutral-600 hover:text-secondary">
                      <span className={`flex h-5 min-w-5 items-center justify-center rounded px-1 text-xs ${index < 3 ? "bg-pink-50 text-pink-500" : "bg-neutral-100 text-neutral-400"}`}>{index + 1}</span>
                      <span className="truncate group-hover:underline">{story.title}</span>
                    </Link>
                  ))}
            </div>
            {!loading && announcementItems.length === 0 && <div className="py-8 text-center text-neutral-400">暂时还没有内容</div>}
            {!loading && latest.length > 0 && page < pages && (
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="mx-auto mt-4 block w-fit text-sm text-neutral-400 hover:text-secondary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? "正在加载..." : "›　加载更多"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 各专区热门内容 */}
      <section className="section-surface-soft py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-primary">专区热门</h2>
              <p className="text-neutral-500 text-sm mt-1">每个专区都有值得被看见的内容</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {homeSections.map((section) => (
              <div key={section.key} className="rounded-xl bg-white p-4 shadow-card">
                <div className="flex items-center justify-between pb-3 mb-2">
                  <div>
                    <h3 className="font-bold text-primary">{section.title}</h3>
                    <p className="text-xs text-neutral-400 mt-1">{section.description}</p>
                  </div>
                  <Link to={section.path} className="text-xs text-secondary hover:underline">更多</Link>
                </div>
                {loading ? (
                  <div className="space-y-3 py-2">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-5 rounded skeleton" />)}</div>
                ) : sectionStories[section.key]?.length ? (
                  <div className="space-y-1">
                    {sectionStories[section.key].map((story, index) => (
                      <Link key={story.id} to={`/story/${story.slug}`} className="flex items-center gap-3 rounded-lg py-2 hover:bg-neutral-50 group">
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs ${index < 3 ? "bg-pink-50 text-pink-500" : "bg-neutral-100 text-neutral-400"}`}>{index + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-neutral-700 group-hover:text-secondary">{story.title}</span>
                        <StoryMetrics views={story.views} className="shrink-0 text-xs" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-sm text-neutral-400">暂时还没有热门内容</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 精选故事 */}
      <section className="section-surface py-10">
        <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">精选故事</h2>
            <p className="text-neutral-500 text-sm mt-1">根据读者喜爱度精选的故事</p>
          </div>
          <Link to="/recommend" className="text-secondary hover:underline text-sm">查看更多</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <StoryCardSkeleton key={i} />)
            : featured.map((s, i) => (
                <div key={s.id} className="fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                  <StoryCard story={s} />
                </div>
              ))}
        </div>
        </div>
      </section>

      {/* 阅读排行榜 */}
      <section className="section-surface-soft py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-primary">阅读排行榜</h2>
              <p className="text-neutral-500 text-sm mt-1">根据真实阅读量实时更新</p>
            </div>
            <Link to="/recommend" className="text-secondary hover:underline text-sm">查看全部</Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-3">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 rounded-xl skeleton" />)
              : ranking.map((story, index) => (
                  <Link key={story.id} to={`/story/${story.slug}`} className="group flex items-center gap-3 rounded-xl bg-white/75 p-3 hover:bg-white transition">
                    <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold ${index < 3 ? "bg-amber-400 text-[#263b35]" : "bg-neutral-200 text-neutral-600"}`}>{index + 1}</span>
                    <div className="min-w-0">
                      <div className="font-semibold text-primary truncate group-hover:text-secondary">{story.title}</div>
                      <div className="text-xs text-neutral-500 mt-1 flex items-center gap-2">{story.author.name} · <StoryMetrics views={story.views} className="text-xs" /></div>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* 分类入口 */}
      <section className="section-surface-soft py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-primary mb-6">探索更多内容</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { to: "/code", icon: "code" as const, title: "代码专区", description: "分享代码、工具和开源项目" },
              { to: "/life", icon: "life" as const, title: "生活专区", description: "记录旅行、美食、学习与成长" },
              { to: "/notes", icon: "notes" as const, title: "随心随笔", description: "写下此刻的想法与生活片段" },
            ].map((section, i) => (
              <Link
                key={section.to}
                to={section.to}
                className="group rounded-xl bg-[#163330] p-6 text-white hover:-translate-y-1 transition-transform fade-in-up"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"><SimpleIcon name={section.icon} className="h-6 w-6" /></div>
                  <div>
                    <div className="font-bold text-lg group-hover:text-amber-200">{section.title}</div>
                    <div className="text-sm text-white/65 mt-1">{section.description}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 最新上架 */}
      <section className="section-surface py-10">
        <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">最新上架</h2>
            <p className="text-neutral-500 text-sm mt-1">刚刚加入的新作品</p>
          </div>
          <Link to="/novels" className="text-secondary hover:underline text-sm">更多故事</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <StoryCardSkeleton key={i} />)
            : latest.slice(0, 8).map((s, i) => (
                <div key={s.id} className="fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <StoryCard story={s} />
                </div>
              ))}
        </div>
        </div>
      </section>

      {/* 作者展示 */}
      {authors.length > 0 && (
        <section className="section-surface-soft py-14">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-primary mb-6 text-center">优秀作者</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {authors.slice(0, 4).map((a, i) => (
                <Link to={`/author/${a.id}`} key={a.id} className="block text-center fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                  <img src={a.avatar || "/images/主.jpg"} alt={a.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-3 hover:scale-110 transition-transform" />
                  <div className="font-bold text-primary">{a.name}</div>
                  <div className="text-xs text-neutral-500 mt-1 flex items-center justify-center gap-2">{a.genre || "故事作者"} · <StoryMetrics rating={a.rating} className="text-xs" /></div>
                  <p className="text-sm text-neutral-400 mt-2 line-clamp-2">{a.intro}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 订阅邮件区块 */}
      <section className="bg-[#264653] py-6 md:py-8">
        <div className="container mx-auto grid items-center gap-7 px-4 text-white md:grid-cols-[240px_minmax(220px,1fr)_minmax(360px,1.4fr)] md:gap-10">
          <div className="flex max-w-[280px] flex-col items-start">
            <Link to="/" className="inline-flex items-center transition-opacity hover:opacity-75" aria-label="返回首页">
              <img src="/brand/logo.png" alt="story forest logo" className="h-11 w-auto max-w-[11rem] object-contain" />
            </Link>
            <p className="mt-2 max-w-[250px] text-sm leading-6 text-white/60">记录值得留下的故事，分享生活、阅读与成长中的片段。</p>
          </div>

          <div className="text-sm text-white/55 md:pt-1">
            <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="页脚链接">
              <Link to="/publish" className="transition-colors hover:text-amber-200">分享故事</Link>
              <Link to="/recommend" className="transition-colors hover:text-amber-200">编辑推荐</Link>
              <Link to="/novels" className="transition-colors hover:text-amber-200">小说专区</Link>
              <Link to="/life" className="transition-colors hover:text-amber-200">生活专区</Link>
            </nav>
            <p className="mt-4 leading-6">Copyright © {new Date().getFullYear()} 故事森林 · 用文字记录每一次相遇</p>
            <div className="mt-4 flex items-center gap-2">
              <a href="mailto:hello@storyforest.local" className="footer-social" aria-label="发送邮件" title="发送邮件"><SimpleIcon name="mail" className="h-4 w-4" /></a>
              <a href="mailto:hello@storyforest.local?subject=故事森林反馈" className="footer-social" aria-label="联系故事森林" title="联系故事森林"><SimpleIcon name="message" className="h-4 w-4" /></a>
              <Link to="/recommend" className="footer-social" aria-label="查看推荐" title="查看推荐"><SimpleIcon name="book" className="h-4 w-4" /></Link>
            </div>
          </div>

          <div className="text-center">
          <h2 className="mb-2 text-2xl font-bold md:text-3xl">订阅故事推送</h2>
          <p className="mb-5 text-white/80">获取最新故事更新和专属优惠，每周精选内容直接发送到您的邮箱</p>
          {subscribed ? (
            <div className="inline-block bg-white/20 px-6 py-3 rounded-lg fade-in">
              <span className="inline-flex items-center gap-2"><SimpleIcon name="check" className="h-5 w-5" />订阅成功！我们已发送确认邮件到您的邮箱</span>
            </div>
          ) : (
            <form onSubmit={subscribe} className="max-w-md mx-auto flex gap-2">
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="输入您的邮箱地址"
                className="flex-1 px-4 py-3 rounded-lg text-neutral-800 focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button type="submit" className="px-6 py-3 bg-accent text-white rounded-lg hover:bg-accent/90 transition">
                立即订阅
              </button>
            </form>
          )}
          </div>
        </div>
      </section>
    </div>
  );
}
