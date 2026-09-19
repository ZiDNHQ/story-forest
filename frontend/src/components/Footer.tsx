import { Link, useLocation } from "react-router-dom";

export default function Footer() {
  const { pathname } = useLocation();
  if (pathname === "/") return null;

  return (
    <footer className="relative bg-[#264653] text-white/75">
      <div className="container mx-auto px-6 py-6 md:px-10 lg:px-14">
        <div className="flex max-w-xl flex-col items-start">
          <Link to="/" className="inline-flex items-center transition-opacity hover:opacity-75" aria-label="返回首页">
            <img src="/brand/logo.png" alt="story forest logo" className="h-12 w-auto max-w-[13rem] object-contain" />
          </Link>
          <p className="mt-2 max-w-lg text-sm leading-6 text-white/60">记录值得留下的故事，分享生活、阅读与成长中的片段。</p>
        </div>
      </div>
    </footer>
  );
}
