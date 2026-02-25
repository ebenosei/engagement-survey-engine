import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { getDrillDown } from "@/api/client";
import { SentimentHistogram } from "@/components/charts/SentimentHistogram";
import { cn } from "@/lib/utils";
import type { DrillDownData } from "@/types";

export function DrillDownPage() {
  const { surveyId, topicId } = useParams<{
    surveyId: string;
    topicId: string;
  }>();
  const [data, setData] = useState<DrillDownData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getDrillDown(Number(surveyId), Number(topicId))
      .then(setData)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load")
      )
      .finally(() => setLoading(false));
  }, [surveyId, topicId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-24">
        <p className="text-sm text-slate-500">{error || "Topic not found"}</p>
        <Link
          to={`/dashboard/${surveyId}`}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const sentimentColor =
    data.topic.avg_sentiment > 0.1
      ? "text-sentiment-positive"
      : data.topic.avg_sentiment < -0.1
        ? "text-sentiment-negative"
        : "text-sentiment-neutral";

  return (
    <div className="space-y-6">
      <Link
        to={`/dashboard/${surveyId}`}
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>

      <div>
        <div className="flex items-center gap-3 mb-2">
          <h2 className="text-xl font-bold text-slate-900">
            {data.topic.name}
          </h2>
          <span className={cn("text-sm font-medium", sentimentColor)}>
            {data.topic.avg_sentiment > 0 ? "+" : ""}
            {data.topic.avg_sentiment.toFixed(2)}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {data.topic.keywords.map((kw) => (
            <span
              key={kw}
              className="px-2.5 py-0.5 bg-primary-50 text-primary-700 text-xs rounded-full font-medium"
            >
              {kw}
            </span>
          ))}
        </div>
        <p className="text-sm text-slate-500 mt-2">
          {data.topic.response_count} responses in this topic
        </p>
      </div>

      <SentimentHistogram distribution={data.sentiment_distribution} />

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Sample Responses
        </h3>
        <div className="space-y-3">
          {data.sample_responses.map((resp, i) => (
            <div
              key={i}
              className="flex gap-3 items-start p-3 rounded-lg bg-slate-50"
            >
              <span
                className={cn(
                  "shrink-0 mt-1.5 w-2 h-2 rounded-full",
                  resp.sentiment_label === "positive"
                    ? "bg-sentiment-positive"
                    : resp.sentiment_label === "negative"
                      ? "bg-sentiment-negative"
                      : "bg-sentiment-neutral"
                )}
              />
              <div className="min-w-0">
                <p className="text-sm text-slate-700">{resp.text}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Sentiment: {resp.sentiment_score.toFixed(2)} (
                  {resp.sentiment_label})
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
