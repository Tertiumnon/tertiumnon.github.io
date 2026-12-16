/**
 * Chart renderers: pure functions returning an SVG string.
 *
 * Scales, ticks and number formatting come from d3 (d3-scale / d3-array /
 * d3-format / d3-shape), which is what makes the axes look right — nice tick
 * values, sensible rounding, no hand-rolled scale math.
 *
 * Titles and subtitles wrap instead of overflowing the canvas.
 */
import { max } from "d3-array";
import { format } from "d3-format";
import { scaleLinear, scalePoint } from "d3-scale";
import { curveMonotoneX, line as d3Line } from "d3-shape";
import {
	circleNode,
	label,
	lineNode,
	pathNode,
	rectNode,
	svgDocument,
} from "./svg";
import { chartTheme } from "./theme";

export interface LinePoint {
	label: string;
	/** null = no reading for this point; the line breaks here. */
	value: number | null;
}

export interface LineSeries {
	name: string;
	color?: string;
	points: LinePoint[];
}

export interface LineChartSpec {
	title: string;
	subtitle?: string;
	series: LineSeries[];
	/** Suffix for axis values, e.g. "%". */
	unit?: string;
	/** Prefix for axis values, e.g. "$". */
	prefix?: string;
	/** Decimal places for axis values. */
	decimals?: number;
	/** Draw the legend. Defaults to true when there is more than one series. */
	legend?: boolean;
	width?: number;
}

export interface BarRow {
	label: string;
	a: number;
	b: number;
}

export interface BarChartSpec {
	title: string;
	subtitle?: string;
	rows: BarRow[];
	/** Legend labels for the two bars, e.g. ["февраль", "октябрь"]. */
	legend: [string, string];
	format?: (value: number) => string;
	width?: number;
}

export interface HBarRow {
	label: string;
	value: number;
	/** Right-hand annotation, e.g. the raw "$1 999 → $6 549". */
	hint?: string;
	color?: string;
}

export interface HBarChartSpec {
	title: string;
	subtitle?: string;
	rows: HBarRow[];
	unit?: string;
	/** Symbol shown before the value, e.g. "$". */
	prefix?: string;
	/**
	 * Prefix positive values with "+". Default true, which suits deltas such as
	 * a premium over MSRP; absolute readings like $/month or tok/s want false.
	 */
	signed?: boolean;
	/** Colour by value, e.g. red above 80. */
	colorBy?: (value: number) => string;
	width?: number;
}

const TITLE_SIZE = 16;
const SUB_SIZE = 12;
/** Average glyph advance as a fraction of font size; good enough for wrapping. */
const AVG_GLYPH = 0.55;

const money = (value: number): string => `$${value.toLocaleString("en-US")}`;

const measure = (value: string, size: number): number =>
	value.length * size * AVG_GLYPH;

/** Greedy word wrap. Returns at least one line. */
const wrap = (value: string, size: number, maxWidth: number): string[] => {
	const lines: string[] = [];
	let current = "";
	for (const word of value.split(/\s+/).filter(Boolean)) {
		const candidate = current ? `${current} ${word}` : word;
		if (current && measure(candidate, size) > maxWidth) {
			lines.push(current);
			current = word;
		} else {
			current = candidate;
		}
	}
	if (current) lines.push(current);
	return lines;
};

interface Header {
	titleLines: string[];
	subtitleLines: string[];
	/** Height of the title/subtitle block; the plot starts below it. */
	height: number;
}

const header = (
	title: string,
	subtitle: string | undefined,
	width: number,
	padL: number,
): Header => {
	const maxWidth = width - padL - 8;
	const titleLines = wrap(title, TITLE_SIZE, maxWidth);
	const subtitleLines = subtitle ? wrap(subtitle, SUB_SIZE, maxWidth) : [];
	const height =
		26 +
		(titleLines.length - 1) * 20 +
		(subtitleLines.length ? 20 + (subtitleLines.length - 1) * 16 : 0);
	return { titleLines, subtitleLines, height };
};

const headerNodes = (h: Header, padL: number): string[] => {
	const parts = h.titleLines.map((line, i) =>
		label(line, { x: padL, y: 26 + i * 20, size: TITLE_SIZE, weight: "600" }),
	);
	const subtitleTop = 26 + (h.titleLines.length - 1) * 20 + 20;
	for (const [i, line] of h.subtitleLines.entries()) {
		parts.push(
			label(line, {
				x: padL,
				y: subtitleTop + i * 16,
				size: SUB_SIZE,
				opacity: 0.62,
			}),
		);
	}
	return parts;
};

const axisFormat = (
	prefix: string,
	suffix: string,
	decimals: number,
): ((n: number) => string) => {
	const base = decimals > 0 ? format(`.${decimals}f`) : format("d");
	return (n: number) => `${prefix}${base(n)}${suffix}`;
};

/** Tick values that fit the available width, thinning labels when needed. */
const thinLabels = <T>(
	items: T[],
	maxLabels: number,
): { item: T; index: number }[] => {
	const stride = Math.max(1, Math.ceil(items.length / maxLabels));
	return items
		.map((item, index) => ({ item, index }))
		.filter(({ index }) => index % stride === 0 || index === items.length - 1);
};

export const lineChart = (spec: LineChartSpec): string => {
	const width = spec.width ?? 720;
	const padL = 66;
	const padR = 24;
	const plotW = width - padL - padR;
	const head = header(spec.title, spec.subtitle, width, padL);
	const plotTop = head.height + 24;
	const plotH = 250;
	const legend = spec.legend !== false && spec.series.length > 1;
	const height = plotTop + plotH + (legend ? 70 : 34);

	const values = spec.series
		.flatMap((s) => s.points.map((p) => p.value))
		.filter((v): v is number => v !== null);
	const extent = [Math.min(...values), Math.max(...values)];
	const span = extent[1] - extent[0] || 1;
	const y = scaleLinear()
		.domain([Math.max(0, extent[0] - span * 0.18), extent[1] + span * 0.12])
		.range([plotTop + plotH, plotTop]);

	const labels = spec.series[0].points.map((p) => p.label);
	const x = scalePoint<string>()
		.domain(labels)
		.range([padL, padL + plotW]);
	const fmt = axisFormat(
		spec.prefix ?? "",
		spec.unit ?? "",
		spec.decimals ?? 0,
	);

	const parts = headerNodes(head, padL);

	for (const tick of y.ticks(5)) {
		parts.push(lineNode(padL, y(tick), padL + plotW, y(tick), 0.14));
		parts.push(
			label(fmt(tick), {
				x: padL - 9,
				y: y(tick) + 4,
				size: 11.5,
				opacity: 0.62,
				anchor: "end",
			}),
		);
	}
	parts.push(
		lineNode(padL, plotTop + plotH, padL + plotW, plotTop + plotH, 0.45, 1.2),
	);

	const generator = d3Line<{ x: number; y: number | null }>()
		.defined((d) => d.y !== null)
		.curve(curveMonotoneX)
		.x((d) => d.x)
		.y((d) => d.y ?? 0);

	spec.series.forEach((series, si) => {
		const color =
			series.color ?? chartTheme.series[si % chartTheme.series.length];
		const d = generator(
			series.points.map((p) => ({
				x: x(p.label) ?? padL,
				// Scale through the y scale: passing the raw value here would draw
				// the line at pixel == value, which lands outside the plot area.
				y: p.value === null ? null : y(p.value),
			})),
		);
		if (d) parts.push(pathNode(d, color));
		series.points.forEach((p) => {
			if (p.value === null) return;
			parts.push(circleNode(x(p.label) ?? padL, y(p.value), 3.2, color));
		});
	});

	const maxLabels = Math.max(2, Math.floor(plotW / 46));
	for (const { item, index } of thinLabels(labels, maxLabels)) {
		parts.push(
			label(item, {
				x: x(labels[index]) ?? padL,
				y: plotTop + plotH + 20,
				size: 11.5,
				opacity: 0.62,
				anchor: "middle",
			}),
		);
	}

	if (legend) {
		spec.series.forEach((series, si) => {
			const color =
				series.color ?? chartTheme.series[si % chartTheme.series.length];
			const lx = padL + (si % 3) * (plotW / 3);
			const ly = plotTop + plotH + 48 + Math.floor(si / 3) * 22;
			parts.push(rectNode(lx, ly - 8, 10, 10, color, 2));
			parts.push(label(series.name, { x: lx + 16, y: ly, size: 12 }));
		});
	}

	return svgDocument(width, height, spec.title, parts.join("\n"));
};

export const barChart = (spec: BarChartSpec): string => {
	const width = spec.width ?? 720;
	const padL = 148;
	const padR = 118;
	const barW = 15;
	const gap = 5;
	const rowH = barW * 2 + gap + 22;
	const plotW = width - padL - padR;
	const head = header(spec.title, spec.subtitle, width, padL);
	const fmt = spec.format ?? money;

	const peak = max(spec.rows.flatMap((r) => [r.a, r.b])) ?? 1;
	const scale = (value: number) => (value / peak) * (plotW - 140);

	const parts = headerNodes(head, padL);

	spec.rows.forEach((row, i) => {
		const cy = head.height + 24 + i * rowH + rowH / 2;
		const aTop = cy - gap / 2 - barW;
		const bTop = cy + gap / 2;
		const delta = row.a > 0 ? Math.round(((row.b - row.a) / row.a) * 100) : 0;
		parts.push(
			label(row.label, { x: padL - 10, y: cy + 4, size: 12, anchor: "end" }),
		);
		parts.push(
			rectNode(padL, aTop, scale(row.a), barW, chartTheme.series[0], 3),
		);
		parts.push(
			rectNode(padL, bTop, scale(row.b), barW, chartTheme.series[1], 3),
		);
		parts.push(
			label(fmt(row.a), {
				x: padL + scale(row.a) + 8,
				y: aTop + barW - 3,
				size: 11,
				opacity: 0.62,
			}),
		);
		parts.push(
			label(`${fmt(row.b)}  ${delta >= 0 ? "+" : ""}${delta}%`, {
				x: padL + scale(row.b) + 8,
				y: bTop + barW - 3,
				size: 11,
				weight: "600",
			}),
		);
	});

	const ly = head.height + 24 + spec.rows.length * rowH + 8;
	parts.push(rectNode(padL, ly, 10, 10, chartTheme.series[0], 2));
	parts.push(label(spec.legend[0], { x: padL + 16, y: ly + 8, size: 12 }));
	parts.push(rectNode(padL + 220, ly, 10, 10, chartTheme.series[1], 2));
	parts.push(label(spec.legend[1], { x: padL + 236, y: ly + 8, size: 12 }));

	return svgDocument(width, ly + 26, spec.title, parts.join("\n"));
};

export const hBarChart = (spec: HBarChartSpec): string => {
	const width = spec.width ?? 720;
	const padL = 148;
	const padR = 170;
	const rowH = 27;
	const plotW = width - padL - padR;
	const head = header(spec.title, spec.subtitle, width, padL);
	const peak = max(spec.rows.map((r) => r.value)) ?? 1;

	const parts = headerNodes(head, padL);

	spec.rows.forEach((row, i) => {
		const cy = head.height + 24 + i * rowH + rowH / 2;
		const w = (row.value / peak) * plotW;
		const color =
			row.color ??
			(spec.colorBy ? spec.colorBy(row.value) : chartTheme.series[0]);
		parts.push(
			label(row.label, { x: padL - 10, y: cy + 4, size: 12, anchor: "end" }),
		);
		parts.push(rectNode(padL, cy - 8, w, 16, color, 3));
		parts.push(
			label(
				`${spec.prefix ?? ""}${row.value > 0 && spec.signed !== false ? "+" : ""}${row.value}${spec.unit ?? ""}`,
				{
					x: padL + w + 8,
					y: cy + 4,
					size: 11.5,
					weight: "600",
				},
			),
		);
		if (row.hint) {
			parts.push(
				label(row.hint, {
					x: width - 12,
					y: cy + 4,
					size: 11,
					opacity: 0.62,
					anchor: "end",
				}),
			);
		}
	});

	return svgDocument(
		width,
		head.height + 24 + spec.rows.length * rowH + 12,
		spec.title,
		parts.join("\n"),
	);
};
