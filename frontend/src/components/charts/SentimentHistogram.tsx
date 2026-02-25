import Plot from "react-plotly.js";

interface Props {
  distribution: { positive: number; negative: number; neutral: number };
}

export function SentimentHistogram({ distribution }: Props) {
  const labels = ["Positive", "Neutral", "Negative"];
  const values = [
    distribution.positive,
    distribution.neutral,
    distribution.negative,
  ];
  const colors = ["#22c55e", "#94a3b8", "#ef4444"];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Sentiment Distribution
      </h3>
      <Plot
        data={[
          {
            type: "bar",
            x: labels,
            y: values,
            marker: { color: colors },
            hovertemplate: "%{x}: %{y} responses<extra></extra>",
          },
        ]}
        layout={{
          margin: { t: 20, b: 40, l: 50, r: 20 },
          yaxis: { title: "Count" },
          height: 280,
          font: { family: "system-ui, sans-serif", size: 12 },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
        }}
        config={{ displayModeBar: false, responsive: true }}
        className="w-full"
        useResizeHandler
        style={{ width: "100%" }}
      />
    </div>
  );
}
