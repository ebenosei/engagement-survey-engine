import { useParams, useNavigate } from "react-router-dom";
import { Download, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";
import { TopicBarChart } from "@/components/charts/TopicBarChart";
import { SentimentTrendLine } from "@/components/charts/SentimentTrendLine";
import { TopicCard } from "@/components/TopicCard";
import { getExportUrl } from "@/api/client";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

export function DashboardPage() {
  const { surveyId } = useParams<{ surveyId: string }>();
  const navigate = useNavigate();
  const { dashboard, loading, processing, error } = useDashboard(
    Number(surveyId)
  );

  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-10 w-10 text-primary-500 animate-spin mb-4" />
        <h2 className="text-lg font-semibold text-slate-700">
          Analyzing responses...
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Running topic modeling and sentiment analysis. This may take a minute.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <AlertCircle className="h-10 w-10 text-red-400 mb-4" />
        <h2 className="text-lg font-semibold text-slate-700">
          Something went wrong
        </h2>
        <p className="text-sm text-slate-500 mt-1">{error}</p>
        <Link
          to="/"
          className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Back to Upload
        </Link>
      </div>
    );
  }

  if (!dashboard) return null;

  const sentimentColor =
    dashboard.overall_sentiment > 0.1
      ? "text-sentiment-positive"
      : dashboard.overall_sentiment < -0.1
        ? "text-sentiment-negative"
        : "text-sentiment-neutral";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <Link
            to="/"
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 mb-2"
          >
            <ArrowLeft className="h-3 w-3" /> Back
          </Link>
          <h2 className="text-xl font-bold text-slate-900">
            {dashboard.survey.name}
          </h2>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-sm text-slate-500">
              {dashboard.total_responses} responses
            </span>
            <span className={cn("text-sm font-medium", sentimentColor)}>
              Overall:{" "}
              {dashboard.overall_sentiment > 0 ? "+" : ""}
              {dashboard.overall_sentiment.toFixed(2)}
            </span>
          </div>
        </div>
        <a
          href={getExportUrl(Number(surveyId))}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopicBarChart
          data={dashboard.topic_frequencies}
          onTopicClick={(id) =>
            navigate(`/dashboard/${surveyId}/topics/${id}`)
          }
        />
        <SentimentTrendLine data={dashboard.sentiment_trends} />
      </div>

      {dashboard.topic_summaries.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Topics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboard.topic_summaries.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onClick={() =>
                  navigate(`/dashboard/${surveyId}/topics/${topic.id}`)
                }
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
