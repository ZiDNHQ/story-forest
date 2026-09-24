import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Stories, StoryDetail as StoryDetailType, Comment } from "../services/api";
import { useAuth } from "../services/auth";
import StoryMetrics from "../components/StoryMetrics";
import SimpleIcon from "../components/SimpleIcon";

export default function StoryDetail() {
  const { slug = "" } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<{ story: StoryDetailType; isFavorited: boolean; isFollowing: boolean; isOwn: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [favorited, setFavorited] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Stories.get(slug)
      .then((d) => {
        setData(d);
        setFavorited(d.isFavorited);
        setFollowing(d.isFollowing);
        setComments(d.story.comments);
      })
      .catch((e) => setError(e.response?.data?.error || "故事加载失败"))
      .finally(() => setLoading(false));
  }, [slug]);

  async function toggleFavorite() {
    if (!user) {
      setActionError("请先登录");
      return;
    }
    try {
      if (favorited) {
        await Stories.unfavorite(slug);
        setFavorited(false);
      } else {
        await Stories.favorite(slug);
        setFavorited(true);
      }
      setActionError(null);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      setActionError(err.response?.data?.error || "操作失败");
    }
  }

  async function toggleFollow() {
    if (!user) {
      setActionError("请先登录");
      return;
    }
    if (!data || followLoading) return;
    setFollowLoading(true);
    try {
      const result = following
        ? await Stories.unfollowAuthor(data.story.author.id)
        : await Stories.followAuthor(data.story.author.id);
      setFollowing(result.following);
      setActionError(null);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      setActionError(err.response?.data?.error || "关注操作失败");
    } finally {
      setFollowLoading(false);
    }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setActionError("请先登录后再评论");
      return;
    }
    if (!commentText.trim()) return;
    try {
      const { comment } = await Stories.createComment(slug, commentText.trim());
      setComments((prev) => [comment, ...prev]);
      setCommentText("");
      setActionError(null);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      setActionError(err.response?.data?.error || "评论失败");
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">加载中...</div>;
  if (error || !data) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <div className="text-red-500 mb-4">{error}</div>
      <Link to="/" className="text-secondary hover:underline">返回首页</Link>
    </div>
  );

  const { story } = data;

  return (
    <div>
      {/* 顶部信息 */}
      <section className="pt-24 pb-10 bg-primary">
        <div className="container mx-auto px-4 text-white">
          <div className="text-sm text-white/70 mb-2">
            <Link to="/" className="hover:text-white">首页</Link> / <Link to="/novels" className="hover:text-white">{story.category}</Link>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">{story.title}</h1>
          <div className="flex items-center flex-wrap gap-3 text-white/80 text-sm">
            <Link to={`/author/${story.author.id}`} className="flex items-center gap-2 hover:text-white">
              <img src={story.author.avatar || ""} alt={story.author.name} className="w-8 h-8 rounded-full object-cover" />
              <span>{story.author.name}</span>
            </Link>
            <span>·</span>
            <StoryMetrics views={story.views} rating={story.rating} className="text-white/80" light />
            <span>·</span>
            <span>{story.wordCount} 字</span>
          </div>
        </div>
      </section>

      {/* 主体 */}
      <section className="py-10 bg-neutral-50">
        <div className="container mx-auto px-4 grid lg:grid-cols-[1fr_300px] gap-8">
          {/* 正文 */}
          <div className="bg-white rounded-xl shadow-card p-6 md:p-8">
            <div className="story-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{story.content}</ReactMarkdown>
            </div>

            <div className="flex items-center gap-4 mt-8 pt-6 border-t border-neutral-200">
              <button
                onClick={toggleFavorite}
                className={`px-4 py-2 rounded-full text-sm border transition ${
                  favorited ? "bg-accent text-white border-accent" : "border-secondary text-secondary hover:bg-secondary/5"
                }`}
              >
                <span className="inline-flex items-center gap-1.5"><SimpleIcon name="star" className="h-4 w-4" />{favorited ? "已收藏" : "收藏"}</span>
              </button>
              <div className="text-sm text-neutral-500">评分 {story.rating} / 5 ({story.ratingCount} 人评分)</div>
            </div>

            {actionError && <div className="text-red-500 text-sm mt-3">{actionError}</div>}
          </div>

          {/* 侧栏 */}
          <aside className="space-y-6">
            <div className="bg-white rounded-xl shadow-card p-6">
              <h3 className="font-bold text-primary mb-3">作者</h3>
              <Link to={`/author/${story.author.id}`} className="flex items-center gap-3 hover:opacity-90">
                <img src={story.author.avatar || ""} alt="" className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <div className="font-medium text-primary">{story.author.name}</div>
                  <div className="text-xs text-neutral-500">{story.author.genre} · {story.author.works} 部作品</div>
                </div>
              </Link>
              <p className="text-sm text-neutral-500 mt-3">{story.author.intro}</p>
              {user && !data.isOwn && (
                <button
                  type="button"
                  onClick={toggleFollow}
                  disabled={followLoading}
                  className={`mt-4 w-full rounded-full border px-4 py-2 text-sm font-medium transition ${following ? "border-secondary bg-secondary/10 text-secondary hover:bg-secondary/15" : "border-secondary bg-secondary text-white hover:bg-secondary/90"}`}
                >
                  {followLoading ? "处理中..." : following ? "已关注" : "关注作者"}
                </button>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-card p-6">
              <h3 className="font-bold text-primary mb-3">标签</h3>
              <div className="flex flex-wrap gap-2">
                {story.tags.map((t) => (
                  <Link
                    key={t}
                    to={`/tag?tag=${encodeURIComponent(t)}`}
                    className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded hover:bg-secondary/10 hover:text-secondary transition"
                  >
                    {t}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 评论区 */}
      <section className="py-10 bg-white">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-xl font-bold text-primary mb-6">评论 ({comments.length})</h2>
          {user ? (
            <form onSubmit={submitComment} className="mb-6">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="写下你的评论..."
                maxLength={500}
                className="w-full p-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/50"
                rows={3}
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-neutral-400">{commentText.length}/500</span>
                <button type="submit" className="px-4 py-1 bg-secondary text-white rounded-full text-sm hover:bg-secondary/90">发表评论</button>
              </div>
            </form>
          ) : (
            <div className="bg-neutral-50 rounded-lg p-4 mb-6 text-center text-neutral-500 text-sm">
              请先登录后参与评论
            </div>
          )}
          <div className="space-y-4">
            {comments.map((c) => (
              <div key={c.id} className="bg-neutral-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <img src={c.user.avatar || ""} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <span className="font-medium text-sm">{c.user.username}</span>
                  <span className="text-xs text-neutral-400">{new Date(c.createdAt).toLocaleDateString("zh-CN")}</span>
                </div>
                <div className="text-neutral-700 text-sm whitespace-pre-wrap">{c.content}</div>
              </div>
            ))}
            {comments.length === 0 && (
              <div className="text-center text-neutral-400 py-8">还没有评论，快来抢沙发吧</div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
