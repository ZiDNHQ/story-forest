type SectionCategoryNavProps = {
  categories: string[];
  activeCategory: string;
  onSelect: (category: string) => void;
  accentClassName?: string;
};

import SimpleIcon from "./SimpleIcon";

export default function SectionCategoryNav({
  categories,
  activeCategory,
  onSelect,
  accentClassName = "text-secondary",
}: SectionCategoryNavProps) {
  return (
    <nav className="border-y border-neutral-200/80 bg-white/90 shadow-sm" aria-label="内容分类">
      <div className="container mx-auto overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex min-w-max items-center gap-7 md:gap-10">
          {["全部", ...categories].map((category) => {
            const active = activeCategory === category;
            const hasDropdown = category === "全部" && categories.length > 0;
            return (
              <div key={category} className="group relative">
                <button
                  onClick={() => onSelect(category)}
                  className={`relative whitespace-nowrap py-4 text-[15px] transition-colors ${
                    active ? `${accentClassName} font-semibold` : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  {category}
                  {hasDropdown && <SimpleIcon name="chevronDown" className="ml-2 inline-block h-3 w-3 transition-transform group-hover:rotate-180" />}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[3px] rounded-t-full transition-transform duration-200 ${
                      active ? "scale-x-100 bg-current" : "scale-x-0 bg-transparent"
                    }`}
                  />
                </button>
                {hasDropdown && (
                  <div className="invisible absolute left-1/2 top-full z-20 w-52 -translate-x-1/2 translate-y-1 rounded-b-xl bg-white py-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {categories.map((child) => (
                      <button
                        key={child}
                        onClick={() => onSelect(child)}
                        className="block w-full px-5 py-2.5 text-left text-sm text-neutral-600 transition-colors hover:bg-pink-50 hover:text-pink-500"
                      >
                        {child}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
