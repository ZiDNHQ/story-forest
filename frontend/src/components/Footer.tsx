export default function Footer() {
  return (
    <footer className="bg-[#163330]/90 py-7 mt-12 text-white/75">
      <div className="container mx-auto px-4 text-center text-white/65 text-sm">
        © {new Date().getFullYear()} 故事森林. 保留所有权利.
      </div>
    </footer>
  );
}
