/**
 * Minimal SVG string primitives.
 *
 * Charts are emitted as text, never as DOM nodes, so the same code runs in a
 * Bun build script (writing a .svg file) and in an Angular component (writing
 * innerHTML). Nothing here touches the document.
 *
 * Colours are resolved through CSS custom properties with a `currentColor`
 * fallback:
 *   --chart-ink    text, axis labels
 *   --chart-grid   gridlines and axis rules
 *   --chart-surface  the figure background (applied by the host CSS)
 *
 * `var()` does not work in presentation attributes, only in `style`, so text
 * and grid carry inline styles. When the properties are undefined (a standalone
 * .svg file, or an <img>), everything falls back to `currentColor` and the
 * chart follows the page text colour as before. Series colours stay literal
 * because they must remain distinguishable from each other.
 */
import { chartTheme } from "./theme";

export const escapeXml = (value: string): string =>
	value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");

export const round = (n: number): number => Math.round(n * 100) / 100;

export interface TextOptions {
	x: number;
	y: number;
	size?: number;
	/** 1 = full text colour, lower values fade toward the background. */
	opacity?: number;
	weight?: string | number;
	anchor?: "start" | "middle" | "end";
	/** CSS class, so the host page can restyle labels. */
	class?: string;
}

export const label = (value: string, options: TextOptions): string => {
	const {
		x,
		y,
		size = 13,
		opacity = 1,
		weight = "normal",
		anchor = "start",
		class: cls,
	} = options;
	const clsAttr = cls ? ` class="${cls}"` : "";
	const op = opacity < 1 ? ` opacity="${opacity}"` : "";
	return `<text x="${round(x)}" y="${round(y)}" font-size="${size}" style="fill: var(--chart-ink, currentColor)" font-weight="${weight}" text-anchor="${anchor}"${op}${clsAttr}>${escapeXml(value)}</text>`;
};

export const rectNode = (
	x: number,
	y: number,
	width: number,
	height: number,
	fill: string,
	radius = 0,
): string =>
	`<rect x="${round(x)}" y="${round(y)}" width="${round(Math.max(0, width))}" height="${round(Math.max(0, height))}" fill="${fill}" rx="${radius}"/>`;

export const lineNode = (
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	opacity = 0.15,
	width = 1,
): string =>
	`<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" style="stroke: var(--chart-grid, currentColor)" stroke-width="${width}" opacity="${opacity}"/>`;

export const pathNode = (d: string, stroke: string, width = 2.2): string =>
	`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;

export const circleNode = (
	cx: number,
	cy: number,
	radius: number,
	fill: string,
): string =>
	`<circle cx="${round(cx)}" cy="${round(cy)}" r="${radius}" fill="${fill}"/>`;

/**
 * Wrap a body into a standalone SVG document.
 *
 * No background rect: the surrounding figure supplies the panel colour, so the
 * chart stays readable under every theme. width/height stay in viewBox units so
 * an <img> gets a correct intrinsic aspect ratio; viewBox lets CSS scale it.
 */
export const svgDocument = (
	width: number,
	height: number,
	title: string,
	body: string,
): string =>
	[
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" font-family="${chartTheme.font}" role="img" style="color: inherit; max-width: 100%; height: auto;">`,
		`<title>${escapeXml(title)}</title>`,
		body,
		`</svg>`,
	].join("\n");
