import { cn } from "@/lib/utils";
import type { TopicSummary } from "@/types";

interface Props {
  topic: TopicSummary;
  onClick?: () => void;
}

export function TopicCard({ topic, onClick }: Props) {
  const sentimentColor =
    topic.avg_sentiment > 0.1
      ? "text-sentiment-positive"
      : topic.avg_sentiment < -0.1
        ? "text-sentiment-negative"
        : "text-sentiment-neutral";

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border border-slate-200 p-4 text-left hover:border-primary-300 hover:shadow-sm transition-all w-full"
    >
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-slate-800 truncate pr-2">
          {topic.name}
        </h4>
        <span className={cn("text-xs font-medium shrink-0", sentimentColor)}>
          {topic.avg_sentiment > 0 ? "+" : ""}
          {topic.avg_sentiment.toFixed(2)}
        </span>
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {topic.keywords.slice(0, 6).map((kw) => (
          <span
            key={kw}
            className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full"
          >
            {kw}
          </span>
        ))}
      </div>
      <p className="text-xs text-slate-500">{topic.response_count} responses</p>
    </button>
  );
}
