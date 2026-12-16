/**
 * Shared visual tokens for charts, so a chart in a post and a chart in an
 * Angular view look identical.
 */
export interface ChartTheme {
	/** Font stack; the first hit is what most desktops will resolve to. */
	font: string;
	ink: string;
	muted: string;
	grid: string;
	axis: string;
	series: string[];
}

export const chartTheme: ChartTheme = {
	font: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
	ink: "#16181d",
	muted: "#6b7280",
	grid: "#e5e7eb",
	axis: "#9ca3af",
	series: [
		"#3b82f6",
		"#ef4444",
		"#10b981",
		"#f59e0b",
		"#8b5cf6",
		"#ec4899",
		"#14b8a6",
	],
};
