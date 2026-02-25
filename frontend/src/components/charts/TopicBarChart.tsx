import Plot from "react-plotly.js";
import type { TopicFrequency } from "@/types";

interface Props {
  data: TopicFrequency[];
  onTopicClick?: (topicId: number) => void;
}

export function TopicBarChart({ data, onTopicClick }: Props) {
  const sorted = [...data].sort((a, b) => b.count - a.count);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Topic Frequency
      </h3>
      <Plot
        data={[
          {
            type: "bar",
            x: sorted.map((d) => d.topic_name),
            y: sorted.map((d) => d.count),
            marker: { color: "#3b82f6" },
            hovertemplate: "%{x}<br>%{y} responses<extra></extra>",
          },
        ]}
        layout={{
          margin: { t: 20, b: 100, l: 50, r: 20 },
          xaxis: { tickangle: -45 },
          yaxis: { title: "Response Count" },
          height: 350,
          font: { family: "system-ui, sans-serif", size: 12 },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
        }}
        config={{ displayModeBar: false, responsive: true }}
        onClick={(event: { points: Array<{ pointIndex: number }> }) => {
          const pointIndex = event.points[0]?.pointIndex;
          if (pointIndex !== undefined && onTopicClick) {
            onTopicClick(sorted[pointIndex].topic_id);
          }
        }}
        className="w-full"
        useResizeHandler
        style={{ width: "100%" }}
      />
    </div>
  );
}
