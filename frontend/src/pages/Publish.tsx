import { ChangeEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Assets, Stories } from "../services/api";
import { useAuth } from "../services/auth";
import { contentCategories } from "../data/categories";

const categories = contentCategories;

export default function Publish() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedCategory = contentCategories.some((category) => category.name === searchParams.get("category"))
    ? searchParams.get("category") || "科幻"
    : "科幻";
  const [form, setForm] = useState({ title: "", summary: "", category: requestedCategory, tags: "", coverImage: "/images/主.jpg", content: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);

  if (authLoading) {
    return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">正在验证登录状态...</div>;
  }
  if (!user) {
    return <div className="container mx-auto px-4 py-20 text-center text-neutral-500">请先登录后发布故事</div>;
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
      const { story } = await Stories.create({ ...form, tags: form.tags.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean) });
      navigate(`/story/${story.slug}`);
    } catch (err: unknown) {
      const response = err as { response?: { data?: { error?: string } } };
      setError(response.response?.data?.error || "发布失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <Link to="/" className="text-sm text-secondary hover:underline">返回首页</Link>
        <h1 className="text-3xl font-bold text-primary mt-3">发布你的故事</h1>
        <p className="text-neutral-500 mt-2">作者：{user.username}，分享小说、代码、软件经验或生活记录。</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-card p-6 md:p-8 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-primary">故事标题</span>
          <input required maxLength={80} value={form.title} onChange={(e) => update("title", e.target.value)} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder="给故事起一个名字" />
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
            <input value={form.tags} onChange={(e) => update("tags", e.target.value)} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder="用逗号分隔，例如：未来，冒险" />
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-medium text-primary">封面图片</span>
          <input type="file" accept="image/*" onChange={uploadCover} disabled={uploadingCover} className="mt-2 block w-full text-sm text-neutral-500" />
          <span className="mt-1 block text-xs text-neutral-400">{uploadingCover ? "上传中..." : "配置对象存储后会保存为外部资源 URL"}</span>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-primary">内容简介</span>
          <textarea required maxLength={300} value={form.summary} onChange={(e) => update("summary", e.target.value)} rows={3} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder="介绍这篇小说、教程、代码项目或生活记录" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-primary">正文 / 内容</span>
          <textarea required minLength={20} value={form.content} onChange={(e) => update("content", e.target.value)} rows={14} className="mt-2 w-full rounded-lg border border-neutral-200 px-4 py-3 leading-7 focus:outline-none focus:ring-2 focus:ring-secondary/40" placeholder="写下正文、教程步骤、项目说明或你的生活记录" />
        </label>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end">
          <button disabled={submitting} type="submit" className="rounded-full bg-secondary px-7 py-3 text-white transition hover:bg-secondary/90 disabled:opacity-50">
            {submitting ? "发布中..." : "发布故事"}
          </button>
        </div>
      </form>
    </div>
  );
}