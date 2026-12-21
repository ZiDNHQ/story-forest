import { Link } from "react-router-dom";
import { StoryListItem } from "../services/api";
import StoryMetrics from "./StoryMetrics";

export default function StoryCard({ story, hideCover = false, editHref }: { story: StoryListItem; hideCover?: boolean; editHref?: string }) {
  return (
    <article className="story-card h-full bg-white/95 rounded-xl overflow-hidden group flex flex-col">
      {!hideCover && (
        <Link to={`/story/${story.slug}`} className="block relative overflow-hidden aspect-[3/2]">
          <img
            src={story.coverImage}
            alt={story.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
          <span className="absolute top-3 left-3 bg-[#163330]/88 text-white text-xs px-3 py-1 rounded-full">
            {story.category}
          </span>
        </Link>
      )}
      <div className={`flex flex-1 flex-col ${hideCover ? "px-4 pb-3 pt-2" : "p-4 min-h-[168px]"}`}>
        {hideCover && (
          <span className="self-start mb-1 bg-[#163330] text-white text-xs px-3 py-1 rounded-full">
            {story.category}
          </span>
        )}
        <Link to={`/story/${story.slug}`}>
          <h3 className={`text-lg font-bold text-primary hover:text-secondary transition-colors line-clamp-2 ${hideCover ? "" : "min-h-[56px]"}`}>
            {story.title}
          </h3>
        </Link>
        <p className="text-sm text-neutral-500 mt-1 line-clamp-2">{story.summary}</p>
        <div className="flex items-center justify-between mt-auto pt-3 text-xs text-neutral-500">
          {editHref ? (
            <Link to={editHref} className="text-secondary hover:underline">编辑</Link>
          ) : (
            <span>{story.author.name}</span>
          )}
          <StoryMetrics views={story.views} rating={story.rating} />
        </div>
      </div>
    </article>
  );
}
