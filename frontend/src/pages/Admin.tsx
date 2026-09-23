import { useEffect, useState } from "react";
import { Announcements, Announcement, Stories, StoryListItem } from "../services/api";

export default function Admin() {
  const [stories, setStories] = useState<StoryListItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedStoryIds, setSelectedStoryIds] = useState<number[]>([]);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [announcementPublished, setAnnouncementPublished] = useState(true);
  const [announcementPublishAt, setAnnouncementPublishAt] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [storyData, announcementData] = await Promise.all([
        Stories.adminList(),
        Announcements.adminList(),
      ]);
      setStories(storyData.items);
      setAnnouncements(announcementData.items);
      setSelectedStoryIds([]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "管理数据加载失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function removeStory(slug: string) {
    if (!window.confirm("确定删除这篇故事吗？此操作不可撤销。")) return;
    try {
      await Stories.remove(slug);
      setStories((current) => current.filter((story) => story.slug !== slug));
    } catch {
      setMessage("故事删除失败");
    }
  }

  async function editStory(story: StoryListItem) {
    const title = window.prompt("故事标题", story.title);
    if (title === null) return;
    const summary = window.prompt("故事简介", story.summary);
    if (summary === null) return;
    try {
      const result = await Stories.update(story.slug, { title, summary });
      setStories((current) => current.map((entry) => entry.id === story.id ? result.story : entry));
    } catch {
      setMessage("故事修改失败");
    }
  }

  async function togglePublished(story: StoryListItem) {
    try {
      const result = await Stories.update(story.slug, { published: !story.published });
      setStories((current) => current.map((entry) => entry.id === story.id ? result.story : entry));
    } catch {
      setMessage("审核状态更新失败");
    }
  }

  function toggleStorySelection(id: number) {
    setSelectedStoryIds((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  }

  async function bulkUpdate(published: boolean) {
    if (!selectedStoryIds.length) return;
    try {
      await Stories.bulkStatus(selectedStoryIds, published);
      setStories((current) => current.map((story) => selectedStoryIds.includes(story.id) ? { ...story, published } : story));
      setSelectedStoryIds([]);
    } catch {
      setMessage("批量审核失败");
    }
  }

  async function createAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementContent.trim()) return;
    try {
      const result = await Announcements.create({ title: announcementTitle.trim(), content: announcementContent.trim(), published: announcementPublished, publishAt: announcementPublishAt ? new Date(announcementPublishAt).toISOString() : null });
      setAnnouncements((current) => [result.item, ...current]);
      setAnnouncementTitle("");
      setAnnouncementContent("");
      setAnnouncementPublished(true);
      setAnnouncementPublishAt("");
    } catch {
      setMessage("公告创建失败");
    }
  }

  async function removeAnnouncement(id: number) {
    if (!window.confirm("确定删除这条公告吗？")) return;
    try {
      await Announcements.remove(id);
      setAnnouncements((current) => current.filter((item) => item.id !== id));
    } catch {
      setMessage("公告删除失败");
    }
  }

  async function editAnnouncement(item: Announcement) {
    const title = window.prompt("公告标题", item.title);
    if (title === null) return;
    const content = window.prompt("公告内容", item.content);
    if (content === null) return;
    try {
      const result = await Announcements.update(item.id, { title, content });
      setAnnouncements((current) => current.map((entry) => entry.id === item.id ? result.item : entry));
    } catch {
      setMessage("公告修改失败");
    }
  }

  return (
    <div className="container mx-auto px-4 pb-10 pt-28 md:pt-32">
      <div className="mb-8">
        <p className="text-sm text-secondary">ADMIN WORKSPACE</p>
        <h1 className="mt-1 text-3xl font-bold text-primary">管理员工作台</h1>
        <p className="mt-2 text-neutral-500">审核故事发布状态，管理站内公告。</p>
      </div>
      {message && <div className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{message}</div>}
      {loading ? <div className="py-20 text-center text-neutral-400">加载管理数据...</div> : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <section className="rounded-2xl bg-white p-5 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold text-primary">故事管理</h2><span className="text-sm text-neutral-400">已选 {selectedStoryIds.length} / {stories.length} 篇</span></div>
            <div className="mb-4 flex flex-wrap gap-2 text-sm">
              <button type="button" onClick={() => setSelectedStoryIds(selectedStoryIds.length === stories.length ? [] : stories.map((story) => story.id))} className="rounded-lg border border-neutral-200 px-3 py-2">{selectedStoryIds.length === stories.length ? "取消全选" : "全选"}</button>
              <button type="button" onClick={() => bulkUpdate(true)} disabled={!selectedStoryIds.length} className="rounded-lg bg-green-600 px-3 py-2 text-white disabled:opacity-40">批量发布</button>
              <button type="button" onClick={() => bulkUpdate(false)} disabled={!selectedStoryIds.length} className="rounded-lg bg-amber-600 px-3 py-2 text-white disabled:opacity-40">批量下架</button>
            </div>
            <div className="divide-y divide-neutral-100">
              {stories.map((story) => (
                <div key={story.id} className="flex items-center gap-3 py-3">
                  <input type="checkbox" checked={selectedStoryIds.includes(story.id)} onChange={() => toggleStorySelection(story.id)} aria-label={`选择${story.title}`} />
                  <img src={story.coverImage} alt="" className="h-12 w-16 rounded object-cover" />
                  <div className="min-w-0 flex-1"><div className="truncate font-medium text-primary">{story.title}</div><div className="mt-1 text-xs text-neutral-400">{story.category} · {story.author.name} · {story.views.toLocaleString()} 次浏览 · <span className={story.published ? "text-green-600" : "text-amber-600"}>{story.published ? "已发布" : "待审核"}</span></div></div>
                  <div className="flex shrink-0 gap-3 text-sm"><button onClick={() => togglePublished(story)} className={story.published ? "text-amber-600 hover:text-amber-800" : "text-green-600 hover:text-green-800"}>{story.published ? "下架" : "发布"}</button><button onClick={() => editStory(story)} className="text-secondary hover:text-primary">编辑</button><button onClick={() => removeStory(story.slug)} className="text-red-500 hover:text-red-700">删除</button></div>
                </div>
              ))}
              {!stories.length && <div className="py-10 text-center text-neutral-400">暂无可管理故事</div>}
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold text-primary">公告管理</h2><span className="text-sm text-neutral-400">{announcements.length} 条</span></div>
            <form onSubmit={createAnnouncement} className="mb-5 space-y-2 border-b border-neutral-100 pb-5">
              <input value={announcementTitle} onChange={(e) => setAnnouncementTitle(e.target.value)} placeholder="公告标题" maxLength={100} className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
              <textarea value={announcementContent} onChange={(e) => setAnnouncementContent(e.target.value)} placeholder="公告内容" maxLength={2000} rows={3} className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 text-sm text-neutral-600"><input type="checkbox" checked={announcementPublished} onChange={(e) => setAnnouncementPublished(e.target.checked)} />立即发布</label>
              <label className="block text-sm text-neutral-600">定时发布<input type="datetime-local" value={announcementPublishAt} onChange={(e) => setAnnouncementPublishAt(e.target.value)} className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2" /></label>
              <button type="submit" className="rounded-full bg-secondary px-4 py-2 text-sm text-white hover:bg-secondary/90">保存公告</button>
            </form>
            <div className="space-y-3">
              {announcements.map((item) => (
                <div key={item.id} className="rounded-lg border border-neutral-100 p-3"><div className="font-medium text-primary">{item.title}</div><p className="mt-1 line-clamp-2 text-sm text-neutral-500">{item.content}</p><div className="mt-2 text-xs text-neutral-400">{item.published ? (item.publishAt ? `定时：${new Date(item.publishAt).toLocaleString()}` : "已发布") : "草稿"}</div><div className="mt-3 flex gap-3 text-xs"><button onClick={() => editAnnouncement(item)} className="text-secondary hover:underline">编辑</button><button onClick={() => removeAnnouncement(item.id)} className="text-red-500 hover:underline">删除</button></div></div>
              ))}
              {!announcements.length && <div className="py-10 text-center text-neutral-400">暂无公告</div>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
