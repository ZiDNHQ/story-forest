export type StorySortMode = "综合" | "更新" | "浏览" | "点赞" | "评论";

type StorySortBarProps = {
  value: StorySortMode;
  onChange: (mode: StorySortMode) => void;
};

const modes: StorySortMode[] = ["综合", "更新", "浏览", "点赞", "评论"];

export default function StorySortBar({ value, onChange }: StorySortBarProps) {
  return (
    <div className="mb-5 flex items-center gap-1 text-sm text-neutral-400" aria-label="内容排序">
      {modes.map((mode, index) => (
        <span key={mode} className="flex items-center gap-1">
          {index > 0 && <span className="text-neutral-300">{index === 1 ? "|" : "·"}</span>}
          <button
            onClick={() => onChange(mode)}
            className={`transition-colors ${value === mode ? "font-medium text-primary" : "hover:text-secondary"}`}
          >
            {mode}
          </button>
        </span>
      ))}
    </div>
  );
}