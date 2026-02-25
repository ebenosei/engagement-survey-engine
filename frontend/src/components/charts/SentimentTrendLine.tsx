import Plot from "react-plotly.js";
import type { SentimentTrend } from "@/types";

interface Props {
  data: SentimentTrend[];
  title?: string;
}

export function SentimentTrendLine({
  data,
  title = "Sentiment Over Time",
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>
      {data.length === 0 ? (
        <p className="text-sm text-slate-400 py-12 text-center">
          No date data available for trend analysis
        </p>
      ) : (
        <Plot
          data={[
            {
              type: "scatter",
              mode: "lines+markers",
              x: data.map((d) => d.date),
              y: data.map((d) => d.avg_sentiment),
              marker: { color: "#2563eb", size: 6 },
              line: { color: "#3b82f6", width: 2 },
              hovertemplate:
                "Date: %{x}<br>Sentiment: %{y:.3f}<br>Responses: %{customdata}<extra></extra>",
              customdata: data.map((d) => d.count),
            },
          ]}
          layout={{
            margin: { t: 20, b: 50, l: 60, r: 20 },
            yaxis: { title: "Avg Sentiment", range: [-1, 1] },
            xaxis: { title: "Date" },
            height: 350,
            shapes: [
              {
                type: "line",
                x0: 0,
                x1: 1,
                xref: "paper",
                y0: 0,
                y1: 0,
                line: { color: "#94a3b8", dash: "dot", width: 1 },
              },
            ],
            font: { family: "system-ui, sans-serif", size: 12 },
            paper_bgcolor: "transparent",
            plot_bgcolor: "transparent",
          }}
          config={{ displayModeBar: false, responsive: true }}
          className="w-full"
          useResizeHandler
          style={{ width: "100%" }}
        />
      )}
    </div>
  );
}
