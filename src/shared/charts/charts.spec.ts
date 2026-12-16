import { describe, expect, it } from "vitest";

import { barChart, hBarChart, lineChart } from "./charts";
import { chartTheme } from "./theme";

/**
 * Geometry guards. These catch the two failures that are invisible in the
 * source but obvious on screen: labels running off the canvas, and rows
 * colliding with each other.
 */
const bounds = (svg: string): { minX: number; maxX: number; maxY: number } => {
	const nums = (tag: string) =>
		[...svg.matchAll(new RegExp(`<${tag}\\s+[^>]*`, "g"))].map((m) => m[0]);
	const attr = (chunk: string, name: string): number =>
		Number(new RegExp(`${name}="([-\\d.]+)"`).exec(chunk)?.[1] ?? 0);

	const boxes = [...nums("text"), ...nums("rect"), ...nums("line")].map(
		(chunk) => {
			const x = attr(chunk, "x");
			const y = attr(chunk, "y");
			const w = attr(chunk, "width");
			const h = attr(chunk, "height");
			return { x1: x, y1: y, x2: x + w, y2: y + h };
		},
	);
	return {
		minX: Math.min(...boxes.map((b) => b.x1)),
		maxX: Math.max(...boxes.map((b) => b.x2)),
		maxY: Math.max(...boxes.map((b) => b.y2)),
	};
};

const size = (svg: string): { width: number; height: number } => {
	const root = /<svg[^>]*>/.exec(svg)?.[0] ?? "";
	return {
		width: Number(/width="(\d+)"/.exec(root)?.[1] ?? 0),
		height: Number(/height="(\d+)"/.exec(root)?.[1] ?? 0),
	};
};

/**
 * Every coordinate inside `<path d>` data. This is the guard for a line chart
 * that scales its values through the y scale instead of emitting raw values as
 * pixels: without it the path silently lands outside the plot area, over the
 * header, and no other check in this file notices.
 */
const pathPoints = (svg: string): { x: number; y: number }[] =>
	[...svg.matchAll(/<path d="([^"]+)"/g)].flatMap((m) =>
		[...m[1].matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map((p) => ({
			x: Number(p[1]),
			y: Number(p[2]),
		})),
	);

describe("chart surface and ink", () => {
	const svg = lineChart({
		title: "t",
		series: [{ name: "s", points: [{ label: "а", value: 1 }] }],
	});

	it("bakes no background rect, so the figure CSS controls the surface", () => {
		expect(svg).not.toMatch(/<rect[^>]*width="(720|\d{3,})"/);
	});

	it("resolves text and grid through tokens with a currentColor fallback", () => {
		expect(svg).toContain('style="fill: var(--chart-ink, currentColor)"');
		expect(svg).toContain('style="stroke: var(--chart-grid, currentColor)"');
	});

	it("keeps series colours literal so they stay distinguishable", () => {
		expect(svg).toContain(`fill="${chartTheme.series[0]}"`);
	});
});

describe("lineChart", () => {
	const svg = lineChart({
		title: "Индекс цен",
		subtitle: "июль → ноябрь",
		series: [
			{
				name: "GPU",
				points: [
					{ label: "июль", value: 100 },
					{ label: "ноя", value: 144.8 },
				],
			},
		],
	});

	it("stays inside its viewBox", () => {
		const { width, height } = size(svg);
		const b = bounds(svg);
		expect(b.minX).toBeGreaterThanOrEqual(0);
		expect(b.maxX).toBeLessThanOrEqual(width);
		expect(b.maxY).toBeLessThanOrEqual(height);
	});

	it("draws the line through the same points as the markers", () => {
		// Circles are positioned through the y scale. The path must agree with them:
		// building it from raw values instead of scaled ones still passes a viewBox
		// check for benign fixtures, but the line detaches from its own markers.
		const circles = [
			...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)"/g),
		].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
		const pts = pathPoints(svg);
		expect(circles.length).toBeGreaterThan(0);
		expect(pts).toHaveLength(circles.length);
		pts.forEach((p, i) => {
			expect(p.x).toBeCloseTo(circles[i].x, 1);
			expect(p.y).toBeCloseTo(circles[i].y, 1);
		});
	});

	it("breaks the line where a reading is missing", () => {
		const gapped = lineChart({
			title: "t",
			series: [
				{
					name: "s",
					points: [
						{ label: "а", value: 1 },
						{ label: "б", value: null },
						{ label: "в", value: 3 },
					],
				},
			],
		});
		const paths = [...gapped.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
		expect(paths).toHaveLength(1);
		// one M (move) per contiguous run: two runs here
		expect(paths[0].match(/M/g)).toHaveLength(2);
	});

	it("draws no marker for a missing reading", () => {
		const gapped = lineChart({
			title: "t",
			series: [
				{
					name: "s",
					points: [
						{ label: "а", value: null },
						{ label: "б", value: 2 },
					],
				},
			],
		});
		expect([...gapped.matchAll(/<circle/g)]).toHaveLength(1);
	});

	it("uses the theme series colour when none is given", () => {
		expect(svg).toContain(chartTheme.series[0]);
	});
});

describe("barChart", () => {
	const svg = barChart({
		title: "Fev vs Okt",
		rows: [
			{ label: "RTX 5090", a: 3500, b: 9400 },
			{ label: "Arc B580", a: 300, b: 350 },
		],
		legend: ["февраль", "октябрь"],
	});

	it("keeps rows from colliding", () => {
		// bars are 15px tall with a 5px gap, so no two bars may overlap
		const barYs = [...svg.matchAll(/<rect[^>]*height="15"[^>]*>/g)]
			.map((m) => Number(/y="([-\d.]+)"/.exec(m[0])?.[1]))
			.sort((a, b) => a - b);
		expect(barYs).toHaveLength(4);
		for (let i = 1; i < barYs.length; i++) {
			expect(barYs[i] - barYs[i - 1]).toBeGreaterThanOrEqual(15);
		}
	});

	it("stays inside its viewBox", () => {
		const { width, height } = size(svg);
		const b = bounds(svg);
		expect(b.maxX).toBeLessThanOrEqual(width);
		expect(b.maxY).toBeLessThanOrEqual(height);
	});

	it("never renders a negative width", () => {
		expect(svg).not.toMatch(/width="-/);
		expect(svg).not.toMatch(/height="-/);
	});
});

describe("hBarChart", () => {
	const svg = hBarChart({
		title: "Retail vs MSRP",
		rows: [
			{ label: "RTX 5090 32GB", value: 228, hint: "$1 999 → $6 549" },
			{ label: "Arc B570 10GB", value: 32, hint: "$219 → $289" },
		],
		unit: "%",
	});

	it("renders a value prefix and drops the plus sign when asked", () => {
		// Absolute readings ($/month, tok/s) must not read as deltas.
		const money = hBarChart({
			title: "t",
			rows: [{ label: "a", value: 49 }],
			prefix: "$",
			signed: false,
		});
		expect(money).toContain(">$49<");
		expect(money).not.toContain(">+$");
	});

	it("keeps the plus sign for deltas by default", () => {
		expect(svg).toContain(">+228%<");
		expect(svg).toContain(">+32%<");
	});

	it("stays inside its viewBox", () => {
		const { width, height } = size(svg);
		const b = bounds(svg);
		expect(b.minX).toBeGreaterThanOrEqual(0);
		expect(b.maxX).toBeLessThanOrEqual(width);
		expect(b.maxY).toBeLessThanOrEqual(height);
	});

	it("escapes markup coming from labels", () => {
		const injected = hBarChart({
			title: "t",
			rows: [{ label: `<script>alert("x")</script>`, value: 1, hint: "a & b" }],
		});
		expect(injected).not.toContain("<script>");
		expect(injected).toContain("&lt;script&gt;");
		expect(injected).toContain("a &amp; b");
	});

	it("colours rows through colorBy", () => {
		const coloured = hBarChart({
			title: "t",
			rows: [
				{ label: "a", value: 95 },
				{ label: "b", value: 10 },
			],
			colorBy: (v) => (v > 50 ? "#ef4444" : "#10b981"),
		});
		expect(coloured).toContain("#ef4444");
		expect(coloured).toContain("#10b981");
	});
});
