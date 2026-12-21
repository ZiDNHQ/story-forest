import { useEffect, useState, useRef, type MouseEvent as ReactMouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../services/auth";
import { Auth, Profile as ProfileApi, Stories, StoryListItem, type MyProfile } from "../services/api";
import AuthModal from "./AuthModal";
import StoryMetrics from "./StoryMetrics";
import SimpleIcon from "./SimpleIcon";

export default function Navbar({ nightMode, onToggleTheme }: { nightMode: boolean; onToggleTheme: (event: ReactMouseEvent<HTMLButtonElement>) => void }) {
  const { user, logout, refresh } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StoryListItem[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [myProfile, setMyProfile] = useState<MyProfile | null>(null);
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState("");
  const [savingBio, setSavingBio] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    if (!user) {
      setMyProfile(null);
      setProfileMenuOpen(false);
      setEditingBio(false);
      setEditingName(false);
      return;
    }
    ProfileApi.mine().then(setMyProfile).catch(() => {});
  }, [user]);

  async function saveName() {
    const next = nameDraft.trim();
    if (next.length < 2) {
      setNameError("昵称至少 2 个字符");
      return;
    }
    setSavingName(true);
    setNameError("");
    try {
      await Auth.updateProfile({ username: next });
      await refresh();
      setEditingName(false);
    } catch (err: unknown) {
      setNameError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "昵称修改失败");
    } finally {
      setSavingName(false);
    }
  }

  async function saveBio() {
    setSavingBio(true);
    try {
      await Auth.updateProfile({ bio: bioDraft.trim() || null });
      await refresh();
      setMyProfile((prev) => (prev ? { ...prev, author: prev.author ? { ...prev.author, intro: bioDraft.trim() || null } : prev.author } : prev));
      setEditingBio(false);
    } finally {
      setSavingBio(false);
    }
  }

  // 滚动监听：>50px 时导航栏变矮 + 加阴影
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 实时搜索（输入 >=2 字才查后端）
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      Stories.list({ q: query.trim(), limit: 6 })
        .then((r) => setResults(r.items))
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 200); // 防抖
    return () => clearTimeout(t);
  }, [query]);

  // 点击外部关闭搜索
  useEffect(() => {
    function onClick(e: globalThis.MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function gotoStory(slug: string) {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
    navigate(`/story/${slug}`);
  }

  const navItems = [
    { to: "/", label: "首页" },
    { to: "/novels", label: "小说专区" },
    {
      to: "/code",
      label: "代码专区",
      children: ["前端开发", "后端开发", "实用软件", "开源项目"],
    },
    {
      to: "/life",
      label: "生活专区",
      children: ["生活日常", "旅行见闻", "美食记录", "学习笔记", "职业经验"],
    },
    { to: "/notes", label: "随心随笔" },
  ];
  const solidPage = location.pathname === "/admin" || location.pathname.startsWith("/profile") || location.pathname.startsWith("/publish") || location.pathname === "/tag" || location.pathname === "/recommend" || location.pathname === "/favorites" || location.pathname === "/history" || location.pathname.startsWith("/author/");

  return (
    <>
      <header className={`fixed w-full z-40 transition-all duration-300 ${
        scrolled || solidPage
          ? solidPage
            ? "nav-scrolled bg-[#163330] border-b border-white/20 py-2 shadow-md"
            : "nav-scrolled bg-[#163330]/88 backdrop-blur-md border-b border-white/20 py-2 shadow-md"
          : "bg-transparent border-b border-transparent py-3 shadow-none"
      }`}>
        <div className="container mx-auto px-4 flex min-h-12 items-center gap-5">
          <Link to="/" className="flex shrink-0 items-center gap-3 px-1 py-1 transition hover:opacity-90" aria-label="首页">
            <span className="glass-logo" aria-hidden="true">
              <img src="/brand/logo.png" alt="story forest logo" className="h-12 w-auto max-w-[16rem] object-contain" />
              <span className="glass-logo__shine" />
            </span>
          </Link>

          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-6 lg:gap-9 xl:gap-11 md:flex">
            {navItems.map((n) => (
              <div key={n.to} className="group relative shrink-0">
                <Link to={n.to} className="nav-link flex items-center gap-1 whitespace-nowrap py-2 text-[15px] lg:text-base text-[#5d6f67] hover:text-secondary transition-colors">
                  {n.label}
                  {n.children && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 10"
                      className="mt-0.5 h-2 w-3 text-current transition-transform duration-200 group-hover:-rotate-90"
                    >
                      <path d="M1 1.5 8 8.5 15 1.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                    </svg>
                  )}
                </Link>
                {n.children && (
                  <div className="invisible absolute left-1/2 top-full z-50 w-32 -translate-x-1/2 translate-y-1 origin-top rounded-xl border border-white/80 bg-[#fffdf7]/95 p-1.5 opacity-0 shadow-[0_14px_30px_rgba(44,62,80,0.16)] scale-95 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
                    {n.children.map((child) => (
                      <Link
                        key={child}
                        to={`${n.to}?cat=${encodeURIComponent(child)}`}
                        className="block whitespace-nowrap rounded-lg px-3 py-2.5 text-sm text-neutral-600 transition-colors hover:bg-secondary/8 hover:text-secondary"
                      >
                        {child}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            {/* 搜索按钮 */}
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className={`search-trigger shrink-0 rounded-full p-2 transition-colors ${searchOpen ? "is-active" : "hover:bg-neutral-100"}`}
              title="搜索"
              aria-label="搜索"
              aria-expanded={searchOpen}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-neutral-600" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" strokeLinecap="round" />
              </svg>
            </button>

            <button
              onClick={onToggleTheme}
              className="theme-toggle shrink-0 rounded-full p-2 transition-colors"
              title={nightMode ? "切换到日间模式" : "切换到夜间模式"}
              aria-label={nightMode ? "切换到日间模式" : "切换到夜间模式"}
              aria-pressed={nightMode}
            >
              <SimpleIcon name={nightMode ? "sun" : "moon"} className="h-5 w-5" />
            </button>

            {/* 用户区 */}
            {user ? (
              <div className="hidden shrink-0 md:flex items-center space-x-3">
                {user.role === "admin" && <Link to="/admin" className="text-sm text-amber-600 hover:text-primary transition-colors">管理</Link>}
                <div
                  className="group relative"
                  onMouseEnter={() => setProfileMenuOpen(true)}
                  onMouseLeave={() => { if (!editingBio && !editingName) setProfileMenuOpen(false); }}
                >
                  <Link to="/profile" title="个人主页" className="flex items-center gap-2">
                    <img
                      src={user.avatar || ""}
                      alt={user.username}
                      className="relative z-50 h-8 w-8 rounded-full object-cover ring-2 ring-secondary/30 transition-all duration-300 group-hover:scale-[1.6] group-hover:shadow-xl"
                    />
                    <span className="text-sm font-medium">{user.username}</span>
                  </Link>
                  {profileMenuOpen && (
                    <div className="absolute right-0 top-full z-40 w-72 pt-1">
                      <div className="-mt-2 rounded-2xl border border-neutral-100 bg-white p-5 text-neutral-800 shadow-[0_18px_48px_rgba(15,23,42,0.18)]">
                        <div className="flex flex-col items-center text-center">
                          <div className="font-semibold text-primary">{user.username}</div>
                          {editingName ? (
                            <div className="mt-2 w-full">
                              <input
                                value={nameDraft}
                                onChange={(e) => setNameDraft(e.target.value)}
                                maxLength={20}
                                placeholder="输入新昵称"
                                className="w-full rounded-lg border border-neutral-200 p-2 text-sm text-neutral-700 focus:border-secondary focus:outline-none"
                              />
                              {nameError && <p className="mt-1 text-left text-xs text-red-500">{nameError}</p>}
                              <div className="mt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setEditingName(false)} className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 hover:bg-neutral-100">取消</button>
                                <button type="button" onClick={saveName} disabled={savingName} className="rounded-full bg-secondary px-3 py-1 text-xs text-white hover:bg-secondary/90 disabled:opacity-60">{savingName ? "保存中" : "保存"}</button>
                              </div>
                            </div>
                          ) : editingBio ? (
                            <div className="mt-2 w-full">
                              <textarea
                                value={bioDraft}
                                onChange={(e) => setBioDraft(e.target.value)}
                                rows={3}
                                maxLength={200}
                                placeholder="写一句简介..."
                                className="w-full rounded-lg border border-neutral-200 p-2 text-sm text-neutral-700 focus:border-secondary focus:outline-none"
                              />
                              <div className="mt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setEditingBio(false)} className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 hover:bg-neutral-100">取消</button>
                                <button type="button" onClick={saveBio} disabled={savingBio} className="rounded-full bg-secondary px-3 py-1 text-xs text-white hover:bg-secondary/90 disabled:opacity-60">{savingBio ? "保存中" : "保存"}</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{myProfile?.author?.intro || user.bio || "还没有个人简介"}</p>
                              <div className="mt-2 flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => { setBioDraft(user.bio || myProfile?.author?.intro || ""); setEditingBio(true); }}
                                  className="text-xs text-secondary hover:underline"
                                >
                                  编辑简介
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setNameDraft(user.username); setNameError(""); setEditingName(true); }}
                                  className="text-xs text-secondary hover:underline"
                                >
                                  修改昵称
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                        <div className="mt-4 grid grid-cols-3 border-y border-neutral-100 py-3 text-center">
                          <Link to="/profile/following" className="hover:text-secondary">
                            <div className="font-semibold">{myProfile?.following.length ?? 0}</div>
                            <div className="text-xs text-neutral-500">关注</div>
                          </Link>
                          <Link to="/profile/followers" className="hover:text-secondary">
                            <div className="font-semibold">{myProfile?.followers.length ?? 0}</div>
                            <div className="text-xs text-neutral-500">粉丝</div>
                          </Link>
                          <Link to="/profile" className="hover:text-secondary">
                            <div className="font-semibold text-secondary">{myProfile?.stories.length ?? 0}</div>
                            <div className="text-xs text-neutral-500">动态</div>
                          </Link>
                        </div>
                        <div className="mt-3 space-y-1 text-sm">
                          <Link to="/profile" className="block rounded-lg px-2 py-1.5 hover:bg-neutral-100">个人中心</Link>
                          <Link to="/profile/favorites" className="block rounded-lg px-2 py-1.5 hover:bg-neutral-100">我的收藏</Link>
                          <Link to="/profile/history" className="block rounded-lg px-2 py-1.5 hover:bg-neutral-100">浏览历史</Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button onClick={logout} className="text-xs text-neutral-500 hover:text-neutral-700">注销</button>
              </div>
            ) : (
              <div className="hidden shrink-0 md:flex items-center space-x-2">
                <button onClick={() => setAuthMode("login")} className="px-3 py-1 text-sm text-secondary border border-secondary rounded-full hover:bg-secondary/5 transition-colors">
                  登录
                </button>
                <button onClick={() => setAuthMode("register")} className="px-3 py-1 text-sm bg-secondary text-white rounded-full hover:bg-secondary/90 transition-colors">
                  注册
                </button>
              </div>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-full hover:bg-neutral-200">
              <SimpleIcon name="menu" className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 顶部展开搜索栏 */}
        {searchOpen && (
          <div ref={searchRef} className="search-panel absolute top-full left-0 right-0 px-4 pb-4 pt-0">
            <div className="container mx-auto">
              <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/80 shadow-[0_18px_48px_rgba(15,23,42,0.14)] backdrop-blur-xl">
                <div className="search-input-row flex items-center gap-3 px-4 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-secondary">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="10.8" cy="10.8" r="6.8" />
                      <path d="m16 16 5 5" strokeLinecap="round" />
                    </svg>
                  </span>
                  <input
                    autoFocus
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Escape") setSearchOpen(false); }}
                    placeholder="搜索故事、作者或分类..."
                    className="flex-1 border-0 bg-transparent py-2 text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
                  />
                  {query && (
                    <button onClick={() => { setQuery(""); setResults([]); }} className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700" aria-label="清空搜索"><SimpleIcon name="close" className="h-4 w-4" /></button>
                  )}
                </div>

                {/* 搜索结果下拉 */}
                {query.trim().length >= 2 && (
                  <div className="search-results border-t border-neutral-100 bg-white/80 max-h-96 overflow-y-auto">
                    {searching ? (
                      <div className="search-loading flex items-center justify-center gap-2 px-4 py-5 text-sm text-neutral-400"><span className="search-spinner" />正在寻找故事...</div>
                    ) : results.length > 0 ? (
                      <div className="p-2 space-y-1">
                        {results.map((s, index) => (
                          <button
                            key={s.id}
                            onClick={() => gotoStory(s.slug)}
                            className="search-result-item w-full flex items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-amber-50/70"
                            style={{ animationDelay: `${index * 55}ms` }}
                          >
                            <img src={s.coverImage} alt={s.title} className="h-12 w-12 rounded-lg object-cover shadow-sm" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-medium text-neutral-800">{s.title}</div>
                              <div className="mt-0.5 truncate text-xs text-neutral-500">{s.author.name} · {s.category}</div>
                            </div>
                            <StoryMetrics rating={s.rating} className="whitespace-nowrap rounded-full bg-neutral-100 px-2 py-1 text-[10px]" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="search-empty px-4 py-5 text-center text-sm text-neutral-400">没有找到相关结果，换个关键词试试</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* 移动端菜单 */}
      {mobileOpen && (
        <div className="md:hidden fixed top-16 left-0 right-0 bg-white border-t border-neutral-200 z-30 py-2 shadow-lg">
          {navItems.map((n) => (
            <div key={n.to}>
              <Link to={n.to} onClick={() => setMobileOpen(false)} className="block px-4 py-2 hover:bg-neutral-100">
                {n.label}
              </Link>
              {n.children?.map((child) => (
                <Link
                  key={child}
                  to={`${n.to}?cat=${encodeURIComponent(child)}`}
                  onClick={() => setMobileOpen(false)}
                  className="block px-8 py-2 text-sm text-neutral-500 hover:bg-neutral-100"
                >
                  {child}
                </Link>
              ))}
            </div>
          ))}
          {user ? (
            <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-2 hover:bg-neutral-100">
              <img src={user.avatar || ""} alt={user.username} className="w-7 h-7 rounded-full object-cover" />
              <span>我的主页</span>
            </Link>
          ) : null}
          {user ? (
            <button onClick={() => { logout(); setMobileOpen(false); }} className="block w-full text-left px-4 py-2 hover:bg-neutral-100">注销</button>
          ) : (
            <div className="flex gap-2 px-4 py-2">
              <button onClick={() => { setAuthMode("login"); setMobileOpen(false); }} className="flex-1 py-1 text-sm border border-secondary text-secondary rounded">登录</button>
              <button onClick={() => { setAuthMode("register"); setMobileOpen(false); }} className="flex-1 py-1 text-sm bg-secondary text-white rounded">注册</button>
            </div>
          )}
        </div>
      )}

      {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} />}
    </>
  );
}
