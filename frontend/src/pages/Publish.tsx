import { ChangeEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Assets, Stories } from "../services/api";
import { useAuth } from "../services/auth";
import { contentCategories } from "../data/categories";

const categories = contentCategories;

const publishProfiles: Record<string, {
  title: string;
  intro: string;
  titlePlaceholder: string;
  tagsPlaceholder: string;
  summaryLabel: string;
  summaryPlaceholder: string;
  contentLabel: string;
  contentPlaceholder: string;
}> = {
  科幻: { title: "发布科幻小说", intro: "把关于未来、太空与未知世界的想象写下来。", titlePlaceholder: "例如：月球背面的最后一座城", tagsPlaceholder: "例如：太空，未来，文明", summaryLabel: "故事梗概", summaryPlaceholder: "介绍世界观、核心冲突和主角将面对的命运", contentLabel: "小说正文", contentPlaceholder: "从一个场景、一个秘密或一次出发开始你的故事" },
  悬疑: { title: "发布悬疑小说", intro: "埋下线索，设计谜案，让读者一步步接近真相。", titlePlaceholder: "例如：雨夜里的第十三封信", tagsPlaceholder: "例如：推理，谜案，反转", summaryLabel: "案件简介", summaryPlaceholder: "交代案件背景、关键人物和等待揭开的疑点", contentLabel: "小说正文", contentPlaceholder: "从案发现场、异常细节或一条线索开始" },
  言情: { title: "发布言情小说", intro: "记录相遇、陪伴与那些没有说出口的心事。", titlePlaceholder: "例如：晚风知道你的名字", tagsPlaceholder: "例如：相遇，成长，陪伴", summaryLabel: "故事简介", summaryPlaceholder: "介绍人物关系、情感冲突和故事的心动瞬间", contentLabel: "小说正文", contentPlaceholder: "写下他们第一次相遇，或一个改变关系的瞬间" },
  历史: { title: "发布历史小说", intro: "在时代洪流中书写人物选择与文明回响。", titlePlaceholder: "例如：长安城外的灯火", tagsPlaceholder: "例如：古代，时代，人物", summaryLabel: "时代背景", summaryPlaceholder: "说明故事所处的年代、地点和主要人物", contentLabel: "小说正文", contentPlaceholder: "从一个时代细节或人物抉择开始" },
  冒险: { title: "发布冒险小说", intro: "分享旅途、探索与意料之外的奇遇。", titlePlaceholder: "例如：地图尽头的蓝色森林", tagsPlaceholder: "例如：探索，旅途，奇遇", summaryLabel: "冒险概要", summaryPlaceholder: "介绍目的地、同行者和这场旅程的目标", contentLabel: "小说正文", contentPlaceholder: "让读者从第一步出发，进入未知之地" },
  前端开发: { title: "发布前端开发文章", intro: "分享网页、界面与交互实践，让灵感真正落地。", titlePlaceholder: "例如：从零搭建一个响应式首页", tagsPlaceholder: "例如：React，CSS，交互", summaryLabel: "实践简介", summaryPlaceholder: "说明项目目标、技术栈和最终实现效果", contentLabel: "教程 / 项目内容", contentPlaceholder: "按步骤写清实现过程、关键代码和踩坑经验" },
  后端开发: { title: "发布后端开发文章", intro: "记录服务、接口与数据库设计中的真实经验。", titlePlaceholder: "例如：一次接口性能优化实践", tagsPlaceholder: "例如：Node.js，API，数据库", summaryLabel: "技术摘要", summaryPlaceholder: "说明问题背景、解决方案和性能或稳定性收益", contentLabel: "技术正文", contentPlaceholder: "从需求、架构或一个具体问题开始拆解" },
  实用软件: { title: "发布软件工具分享", intro: "推荐真正有用的工具，分享效率提升的方法。", titlePlaceholder: "例如：我常用的五个效率工具", tagsPlaceholder: "例如：效率，工具，教程", summaryLabel: "工具简介", summaryPlaceholder: "说明工具适合谁、能解决什么问题", contentLabel: "使用指南", contentPlaceholder: "写清安装、配置、使用步骤以及你的实际体验" },
  开源项目: { title: "发布开源项目", intro: "展示你的项目，与社区一起协作、改进和交流。", titlePlaceholder: "例如：一个轻量的开源日记应用", tagsPlaceholder: "例如：开源，GitHub，协作", summaryLabel: "项目简介", summaryPlaceholder: "介绍项目用途、核心功能和适用场景", contentLabel: "项目说明", contentPlaceholder: "补充运行方式、目录结构、贡献方式或开发计划" },
  生活日常: { title: "分享生活日常", intro: "把平凡日子里的真实片段，留在故事森林里。", titlePlaceholder: "例如：周末清晨的阳台", tagsPlaceholder: "例如：日常，心情，记录", summaryLabel: "这段日子", summaryPlaceholder: "用几句话概括这次记录和当时的心情", contentLabel: "生活记录", contentPlaceholder: "从一个细节、一顿饭或今天发生的小事开始" },
  旅行见闻: { title: "分享旅行见闻", intro: "记录路上的风景、遇见的人和只属于你的目的地。", titlePlaceholder: "例如：在海边小城等一场日落", tagsPlaceholder: "例如：旅行，风景，路线", summaryLabel: "行程简介", summaryPlaceholder: "介绍目的地、出行时间和最值得分享的见闻", contentLabel: "旅行记录", contentPlaceholder: "写下路线、风景、故事和给后来者的建议" },
  美食记录: { title: "分享美食记录", intro: "记录味道、厨房与城市烟火里的小小满足。", titlePlaceholder: "例如：雨天的一锅番茄牛腩", tagsPlaceholder: "例如：美食，食谱，厨房", summaryLabel: "味道简介", summaryPlaceholder: "介绍这道食物的特色、场景或推荐理由", contentLabel: "美食记录", contentPlaceholder: "写下食材、做法、口感和这顿饭背后的故事" },
  学习笔记: { title: "发布学习笔记", intro: "整理知识，也记录自己一步步变得更好的过程。", titlePlaceholder: "例如：我终于理解了事件循环", tagsPlaceholder: "例如：学习，方法，笔记", summaryLabel: "知识摘要", summaryPlaceholder: "概括这次学习的主题、重点和适合的读者", contentLabel: "学习内容", contentPlaceholder: "按自己的理解写下概念、例子、练习和总结" },
  职业经验: { title: "分享职业经验", intro: "分享工作方法与人生选择，为后来者提供一点参考。", titlePlaceholder: "例如：第一次带团队后的三个发现", tagsPlaceholder: "例如：职场，成长，方法", summaryLabel: "经验摘要", summaryPlaceholder: "说明经历背景、遇到的问题和最重要的结论", contentLabel: "经验正文", contentPlaceholder: "从真实经历出发，写下过程、判断和可复用的方法" },
  随心随笔: { title: "写下一篇随笔", intro: "想到什么，就记录什么，让此刻的心情有处可去。", titlePlaceholder: "例如：今天也值得被记住", tagsPlaceholder: "例如：随笔，心情，片段", summaryLabel: "这一刻", summaryPlaceholder: "用一句话留下这篇文字的情绪或念头", contentLabel: "随笔正文", contentPlaceholder: "不必预设主题，从此刻最想说的一句话开始" },
};

export default function Publish() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const editing = Boolean(slug);
  const [searchParams] = useSearchParams();
  const requestedCategory = contentCategories.some((category) => category.name === searchParams.get("category"))
    ? searchParams.get("category") || "科幻"
    : "科幻";
  const [form, setForm] = useState({ title: "", summary: "", category: requestedCategory, tags: "", coverImage: "/images/主.jpg", content: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [loadingStory, setLoadingStory] = useState(editing);
  const [loadError, setLoadError] = useState("");
  const profile = publishProfiles[form.category] || publishProfiles.科幻;

  useEffect(() => {
    if (!slug) return;
    setLoadingStory(true);
    setLoadError("");
    Stories.get(slug)
      .then((d) => {
        if (!d.isOwn) {
          setLoadError("只能修改自己发布的故事");
          return;
        }
        const s = d.story;
        setForm({
          title: s.title,
          summary: s.summary,
          category: s.category,
          tags: (s.tags || []).join("，"),
          coverImage: s.coverImage || "/images/主.jpg",
          content: s.content,
        });
      })
      .catch((err: { response?: { data?: { error?: string } } }) => setLoadError(err.response?.data?.error || "故事加载失败"))
      .finally(() => setLoadingStory(false));
  }, [slug]);

  if (authLoading) {
    return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">正在验证登录状态...</div>;
  }
  if (!user) {
    return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">请先登录后发布故事</div>;
  }
  if (loadingStory) {
    return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">正在加载故事...</div>;
  }
  if (loadError) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="mb-4 text-red-500">{loadError}</div>
        <Link to="/profile" className="text-secondary hover:underline">返回个人主页</Link>
      </div>
    );
  }

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function uploadCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      setUploadingCover(true);
      setError("");
      try {
        const { url } = await Assets.upload(dataUrl, "cover");
        update("coverImage", url);
      } catch (uploadError: unknown) {
        const status = (uploadError as { response?: { status?: number } }).response?.status;
        if (status === 503) {
          update("coverImage", dataUrl);
        } else {
          setError("封面上传失败");
        }
      } finally {
        setUploadingCover(false);
        event.target.value = "";
      }
    };
    reader.readAsDataURL(file);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = { ...form, tags: form.tags.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean) };
      if (slug) {
        await Stories.update(slug, payload);
        navigate(`/story/${slug}`);
      } else {
        const { story } = await Stories.create(payload);
        navigate(`/story/${story.slug}`);
      }
    } catch (err: unknown) {
      const response = err as { response?: { data?: { error?: string } } };
      setError(response.response?.data?.error || (editing ? "保存失败，请稍后重试" : "发布失败，请稍后重试"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <Link to="/" className="text-sm text-secondary hover:underline">返回首页</Link>
        <h1 className="text-3xl font-bold text-primary mt-3">{editing ? "编辑故事" : profile.title}</h1>
        <p className="text-neutral-500 mt-2">作者：{user.username}，{profile.intro}</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-card p-6 md:p-8 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-primary">故事标题</span>
          <input required maxLength={80} value={form.title} onChange={(e) => update("title", e.target.value)} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder={profile.titlePlaceholder} />
        </label>
        <div className="grid md:grid-cols-2 gap-5">
          <label className="block">
            <span className="text-sm font-medium text-primary">内容板块</span>
            <select value={form.category} onChange={(e) => update("category", e.target.value)} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-secondary/40">
              {categories.map((category) => <option key={category.name} value={category.name}>{category.group} · {category.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-primary">标签</span>
            <input value={form.tags} onChange={(e) => update("tags", e.target.value)} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder={profile.tagsPlaceholder} />
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-medium text-primary">封面图片</span>
          <input type="file" accept="image/*" onChange={uploadCover} disabled={uploadingCover} className="mt-2 block w-full text-sm text-neutral-500" />
          <span className="mt-1 block text-xs text-neutral-400">{uploadingCover ? "上传中..." : "配置对象存储后会保存为外部资源 URL"}</span>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-primary">{profile.summaryLabel}</span>
          <textarea required maxLength={300} value={form.summary} onChange={(e) => update("summary", e.target.value)} rows={3} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder={profile.summaryPlaceholder} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-primary">{profile.contentLabel}</span>
          <textarea required minLength={20} value={form.content} onChange={(e) => update("content", e.target.value)} rows={14} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 leading-7 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder={profile.contentPlaceholder} />
        </label>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end">
          <button disabled={submitting} type="submit" className="rounded-full bg-secondary px-7 py-3 text-white transition hover:bg-secondary/90 disabled:opacity-50">
            {submitting ? (editing ? "保存中..." : "发布中...") : (editing ? "保存修改" : "发布故事")}
          </button>
        </div>
      </form>
    </div>
  );
}