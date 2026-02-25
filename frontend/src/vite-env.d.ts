/// <reference types="vite/client" />

declare module "react-plotly.js" {
  import { Component } from "react";
  import Plotly from "plotly.js";

  interface PlotParams {
    data: Plotly.Data[];
    layout?: Partial<Plotly.Layout>;
    config?: Partial<Plotly.Config>;
    frames?: Plotly.Frame[];
    onClick?: (event: Plotly.PlotMouseEvent) => void;
    onHover?: (event: Plotly.PlotMouseEvent) => void;
    className?: string;
    useResizeHandler?: boolean;
    style?: React.CSSProperties;
    divId?: string;
  }

  class Plot extends Component<PlotParams> {}
  export default Plot;
}
