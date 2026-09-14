import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../services/auth";
import { Stories, StoryListItem } from "../services/api";
import AuthModal from "./AuthModal";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StoryListItem[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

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
    function onClick(e: MouseEvent) {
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
    { to: "/code", label: "代码专区" },
    { to: "/life", label: "生活专区" },
    { to: "/notes", label: "随心随笔" },
  ];

  return (
    <>
      <header className={`fixed w-full bg-[#f8f6ee]/78 backdrop-blur-md border-b border-white/40 z-40 transition-all duration-300 ${scrolled ? "py-2 shadow-md" : "py-3 shadow-sm"}`}>
        <div className="container mx-auto px-4 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl text-primary">📖</span>
            <span className="text-xl font-bold text-primary">故事森林</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((n) => (
              <Link key={n.to} to={n.to} className="nav-link text-neutral-700 hover:text-secondary transition-colors">
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            {/* 搜索按钮 */}
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 rounded-full hover:bg-neutral-200 transition-colors"
              title="搜索"
            >
              🔍
            </button>

            {/* 用户区 */}
            {user ? (
              <div className="hidden md:flex items-center space-x-3">
                <Link to="/publish" className="text-sm text-secondary hover:text-primary transition-colors">发布故事</Link>
                {user.role === "admin" && <Link to="/admin" className="text-sm text-amber-600 hover:text-primary transition-colors">管理</Link>}
                <Link to="/profile" title="个人主页" className="flex items-center gap-2">
                  <img src={user.avatar || ""} alt={user.username} className="w-8 h-8 rounded-full object-cover ring-2 ring-secondary/30" />
                  <span className="text-sm font-medium">{user.username}</span>
                </Link>
                <button onClick={logout} className="text-xs text-neutral-500 hover:text-neutral-700">注销</button>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <button onClick={() => setAuthMode("login")} className="px-3 py-1 text-sm text-secondary border border-secondary rounded-full hover:bg-secondary/5 transition-colors">
                  登录
                </button>
                <button onClick={() => setAuthMode("register")} className="px-3 py-1 text-sm bg-secondary text-white rounded-full hover:bg-secondary/90 transition-colors">
                  注册
                </button>
              </div>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-full hover:bg-neutral-200">
              ☰
            </button>
          </div>
        </div>

        {/* 顶部展开搜索栏 */}
        {searchOpen && (
          <div ref={searchRef} className="absolute top-full left-0 right-0 bg-white border-t border-neutral-200 shadow-lg fade-in">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center gap-3">
                <span className="text-neutral-400">🔍</span>
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索故事、作者或分类..."
                  className="flex-1 py-2 text-neutral-800 focus:outline-none bg-transparent"
                />
                {query && (
                  <button onClick={() => { setQuery(""); setResults([]); }} className="text-neutral-400 hover:text-neutral-700">✕</button>
                )}
              </div>

              {/* 搜索结果下拉 */}
              {query.trim().length >= 2 && (
                <div className="mt-3 border-t border-neutral-100 pt-3 max-h-96 overflow-y-auto">
                  {searching ? (
                    <div className="text-center text-neutral-400 py-4 text-sm">搜索中...</div>
                  ) : results.length > 0 ? (
                    <div className="space-y-1">
                      {results.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => gotoStory(s.slug)}
                          className="w-full flex items-center p-2 hover:bg-neutral-100 rounded-lg transition-colors text-left"
                        >
                          <img src={s.coverImage} alt={s.title} className="w-12 h-12 object-cover rounded mr-3" />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-neutral-800 truncate">{s.title}</div>
                            <div className="text-sm text-neutral-500 truncate">{s.author.name} · {s.category}</div>
                          </div>
                          <span className="text-xs text-neutral-400 whitespace-nowrap">⭐ {s.rating}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-neutral-400 py-4 text-sm">没有找到相关结果</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 移动端菜单 */}
      {mobileOpen && (
        <div className="md:hidden fixed top-16 left-0 right-0 bg-white border-t border-neutral-200 z-30 py-2 shadow-lg">
          {navItems.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setMobileOpen(false)} className="block px-4 py-2 hover:bg-neutral-100">
              {n.label}
            </Link>
          ))}
          {user ? (
            <Link to="/publish" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-secondary hover:bg-neutral-100">发布故事</Link>
          ) : null}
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
