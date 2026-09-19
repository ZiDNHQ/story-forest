type StoryMetricsProps = {
  views?: number;
  rating?: number;
  className?: string;
  light?: boolean;
};

export default function StoryMetrics({ views, rating, className = "", light = false }: StoryMetricsProps) {
  const colorClass = light ? "text-white/60" : "text-neutral-400";
  return (
    <span className={`inline-flex items-center gap-3 ${colorClass} ${className}`}>
      {views !== undefined && (
        <span className="inline-flex items-center gap-1" title="浏览量">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
          {views.toLocaleString()}
        </span>
      )}
      {rating !== undefined && (
        <span className="inline-flex items-center gap-1" title="评分">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 8.7 9.2 7.8 12 3Z" />
          </svg>
          {rating}
        </span>
      )}
    </span>
  );
}
