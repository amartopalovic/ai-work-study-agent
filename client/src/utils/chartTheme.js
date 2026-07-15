// Validated against the app card surface #111827 (all slots >= 3:1 contrast).
export const SERIES = ["#3987e5", "#199e70", "#c98500", "#008300", "#9085e9", "#e66767"];

export const CHART = {
  grid: "#1f2937",
  axis: "#374151",
  muted: "#9ca3af",
  tooltipBg: "#161f31",
  tooltipBorder: "#1f2937",
};

export const tooltipStyle = {
  backgroundColor: CHART.tooltipBg,
  border: `1px solid ${CHART.tooltipBorder}`,
  borderRadius: "8px",
  color: "#f9fafb",
  fontSize: "12px",
};
