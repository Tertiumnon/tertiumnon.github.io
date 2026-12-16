/**
 * Static charts for the "Локальные LLM и железо (2026)" post.
 *
 * Renders through the shared chart module (src/shared/charts), so a chart in a
 * post and a chart in an Angular view come from one implementation.
 *
 * Every series is copied from a named public source; the reference is printed
 * under each chart in the post. Edit this file, not the SVG.
 *
 *   bun ./scripts/charts/hardware-prices--create/hardware-prices--create.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";

import {
	barChart,
	type HBarRow,
	hBarChart,
	type LinePoint,
	type LineSeries,
	lineChart,
} from "../../../src/shared/charts/index";

const POST_DIR = "src/assets/posts/2026-12-16--local-llm-hardware-2026";
const IMG_DIR = path.join(POST_DIR, "img");

// Hardware Unboxed ten-market tracker: month-over-month average rise.
const monthlyRises: [string, number][] = [
	["авг", 15],
	["сен", 7],
	["окт", 11],
	["ноя", 6],
];
const cumulative: LinePoint[] = (() => {
	let value = 100;
	const out: LinePoint[] = [{ label: "июль", value: 100 }];
	for (const [label, rise] of monthlyRises) {
		value *= 1 + rise / 100;
		out.push({ label, value: Math.round(value * 10) / 10 });
	}
	return out;
})();

// Tom's Hardware GPU price index: lowest US price on Nov 17 2026.
const streetVsMsrp: HBarRow[] = [
	{ label: "RTX 5090 32GB", value: 228, hint: "$1 999 → $6 549" },
	{ label: "RTX 5080 16GB", value: 124, hint: "$999 → $2 235" },
	{ label: "RX 9060 XT 16GB", value: 109, hint: "$349 → $729" },
	{ label: "RTX 5070 Ti 16GB", value: 87, hint: "$749 → $1 400" },
	{ label: "RTX 5060 Ti 16GB", value: 86, hint: "$429 → $799" },
	{ label: "RX 9060 XT 8GB", value: 80, hint: "$299 → $539" },
	{ label: "RTX 5050 8GB", value: 60, hint: "$249 → $399" },
	{ label: "RX 9070 XT 16GB", value: 60, hint: "$599 → $959" },
	{ label: "RTX 5070 12GB", value: 58, hint: "$549 → $869" },
	{ label: "RTX 5060 8GB", value: 50, hint: "$299 → $449" },
	{ label: "RX 9070 16GB", value: 36, hint: "$549 → $749" },
	{ label: "RX 9070 GRE 12GB", value: 33, hint: "$549 → $729" },
	{ label: "RTX 5060 Ti 8GB", value: 32, hint: "$379 → $499" },
	{ label: "Arc B580 12GB", value: 32, hint: "$249 → $329" },
	{ label: "Arc B570 10GB", value: 32, hint: "$219 → $289" },
];

// TechSpot: cheapest in-stock US price, Feb vs Oct 2026.
const febVsOct = [
	{ label: "RTX 5090", a: 3500, b: 9400 },
	{ label: "RTX 5080", a: 1400, b: 2200 },
	{ label: "RTX 5060 Ti 16GB", a: 500, b: 790 },
	{ label: "RX 9060 XT 16GB", a: 400, b: 620 },
	{ label: "RTX 5070 Ti", a: 1000, b: 1250 },
	{ label: "RX 9070 XT", a: 700, b: 870 },
	{ label: "Arc B580", a: 300, b: 350 },
];

// GPU Sold Used GPU Index: month-end. Base 1000 = first priced day, Mar 24 2026.
const usedIndex: LinePoint[] = [
	{ label: "мар", value: 1004.7 },
	{ label: "апр", value: 963.4 },
	{ label: "май", value: 992.1 },
	{ label: "июн", value: 979.4 },
	{ label: "июл", value: 996.2 },
	{ label: "авг", value: 1012.5 },
	{ label: "сен", value: 1051.6 },
	{ label: "окт", value: 1106.3 },
	{ label: "ноя", value: 1177.7 },
	{ label: "дек*", value: 1186.0 },
];

// GPU Sold: monthly median sold price, US eBay with shipping. null = not tracked.
const usedCards: LineSeries[] = [
	{
		name: "RTX 3090 24GB",
		points: [
			{ label: "авг", value: 1210 },
			{ label: "сен", value: 1460 },
			{ label: "окт", value: 1507 },
			{ label: "ноя", value: 1650 },
			{ label: "дек", value: 1696 },
		],
	},
	{
		name: "RTX 4090 24GB",
		points: [
			{ label: "авг", value: null },
			{ label: "сен", value: 2799 },
			{ label: "окт", value: 3019 },
			{ label: "ноя", value: 3114 },
			{ label: "дек", value: 3196 },
		],
	},
	{
		name: "RTX 5090",
		points: [
			{ label: "авг", value: null },
			{ label: "сен", value: 4449 },
			{ label: "окт", value: 6110 },
			{ label: "ноя", value: 6076 },
			{ label: "дек", value: 6349 },
		],
	},
];

// Unified memory boxes: launch price vs Dec 2026 street price.
const boxes = [
	{ label: "Strix Halo 128GB", a: 1999, b: 3450 },
	{ label: "Mac Studio 128GB", a: 3499, b: 5399 },
	{ label: "DGX Spark 128GB", a: 3999, b: 6950 },
	{ label: "DGX Spark 64GB", a: 4999, b: 4999 },
];

// TrendForce: PC DRAM contract price outlook by quarter.
const memoryOutlook: HBarRow[] = [
	{ label: "IV кв 2026", value: 15.5, hint: "+13–18%" },
	{ label: "I кв 2027", value: 7.5, hint: "+5–10%" },
	{ label: "II кв 2027", value: 5.5, hint: "+3–8%" },
	{ label: "III кв 2027", value: 2.5, hint: "0–5%" },
	{ label: "IV кв 2027", value: 2.5, hint: "0–5%" },
];

// Household electricity tariffs, residential, all taxes included.
// Tariff: GlobalPetrolPrices, March 2026 collection. Europe: Eurostat H1 2026
// median of 39 countries (nrg_pc_204, consumption band 2 500–5 000 kWh).
const electricityByRegion: HBarRow[] = [
	{ label: "Россия", value: 49, hint: "₽6.58/кВт·ч" },
	{ label: "Китай", value: 50, hint: "¥0.532/кВт·ч" },
	{ label: "США", value: 126, hint: "$0.203/кВт·ч" },
	{ label: "Европа (медиана)", value: 147, hint: "$0.238/кВт·ч" },
	{ label: "Германия", value: 242, hint: "€0.362/кВт·ч" },
];

// Measured decode throughput where the model does not fit in VRAM.
// SGLang 1.0 release notes; llama.cpp PR #25294; Edge0 (arXiv 2609.18063);
// the Transformers/HF expert-streaming comparison (A10G 24 GB).
// Row labels must stay within ~20 characters: the hBar gutter right edge sits
// at x=138 and longer labels run off the left edge of the canvas.
const ssdThroughput: HBarRow[] = [
	{ label: "Strata · A10G 24GB", value: 85, hint: "35B, experts в RAM" },
	{ label: "llama.cpp --fit on", value: 63.5, hint: "Q8_0, experts в RAM" },
	{ label: "Edge0 · 24GB", value: 20, hint: "35B MoE, с SSD" },
	{ label: "SGLang 1.0 · 16GB", value: 14, hint: "167 GB, Gen5 NVMe" },
	{ label: "Strata · Mac 32GB", value: 13.5, hint: "с SSD, Metal" },
	{ label: "llama.cpp PR · 128G", value: 2.2, hint: "254 GB, PCIe 4.0" },
];

// The ceiling is arithmetic, not a benchmark: tok/s <= SSD read bandwidth
// divided by the bytes that must be read per token. Sequential read rates:
// PCIe 3.0 x4 NVMe ~3.5 GB/s, 4.0 ~7 GB/s, 5.0 ~14 GB/s.
const READ_VOLUMES_GB = [0.5, 1, 2, 4];
const ceiling = (gbPerSec: number): LinePoint[] =>
	READ_VOLUMES_GB.map((gb) => ({
		label: `${gb} GB`,
		value: Number((gbPerSec / gb).toFixed(1)),
	}));

const nvmeCeiling: LineSeries[] = [
	{ name: "Gen3 · 3.5 GB/s", color: "#8b949e", points: ceiling(3.5) },
	{ name: "Gen4 · 7 GB/s", color: "#3b82f6", points: ceiling(7) },
	{ name: "Gen5 · 14 GB/s", color: "#10b981", points: ceiling(14) },
];

const charts: { file: string; svg: string }[] = [
	{
		file: "gpu-price-index-2026.svg",
		svg: lineChart({
			title: "Индекс цен на видеокарты: июль → ноябрь 2026",
			subtitle:
				"Средний рост по 10 рынкам, месячный трейкер Hardware Unboxed. Июль 2026 = 100",
			series: [{ name: "Индекс цен GPU", points: cumulative }],
			decimals: 1,
		}),
	},
	{
		file: "gpu-street-vs-msrp.svg",
		svg: hBarChart({
			title: "Цена в рознице против MSRP: 17 ноября 2026",
			subtitle:
				"Самая низкая цена на карту с наличием в США, индекс цен GPU Tom's Hardware",
			rows: streetVsMsrp,
			unit: "%",
			colorBy: (value) =>
				value > 80 ? "#ef4444" : value > 50 ? "#f59e0b" : "#10b981",
		}),
	},
	{
		file: "gpu-cheapest-in-stock.svg",
		svg: barChart({
			title: "Самая дешёвая карта в наличии: февраль против октября 2026",
			subtitle: "TechSpot, США. Розничная цена самой дешёвой карты с наличием",
			rows: febVsOct,
			legend: ["февраль 2026", "октябрь 2026"],
		}),
	},
	{
		file: "used-gpu-index.svg",
		svg: lineChart({
			title: "Индекс цен на б/у видеокарты: март → декабрь 2026",
			subtitle:
				"GPU Sold Used GPU Index, завершённые продажи на eBay США. База 1000 = 24 марта 2026. *дек — неполный месяц",
			series: [{ name: "Индекс б/у GPU", points: usedIndex }],
			decimals: 1,
		}),
	},
	{
		file: "used-gpu-24gb.svg",
		svg: lineChart({
			title: "Б/у цены на карты с 24 GB: август → декабрь 2026",
			subtitle:
				"Медианная цена завершённой продажи, eBay США с доставкой. Обрыв линии = месяц не отслеживался",
			series: usedCards,
			prefix: "$",
		}),
	},
	{
		file: "unified-memory-boxes.svg",
		svg: barChart({
			title: "Коробки с unified memory: цена запуска против декабря 2026",
			subtitle:
				"Везде 128 GB, кроме DGX Spark 64GB. Цена запуска — историческая справка, а не текущее предложение",
			rows: boxes,
			legend: ["цена запуска", "декабрь 2026"],
		}),
	},
	{
		file: "electricity-by-region.svg",
		svg: hBarChart({
			title: "Сколько стоит держать риг 24/7: электричество по регионам",
			subtitle:
				"Риг на RTX 5090, 850 W под нагрузкой = 621 кВт·ч в месяц. Тариф домашний, со всеми сборами",
			rows: electricityByRegion,
			prefix: "$",
			signed: false,
			colorBy: (value) =>
				value > 150 ? "#ef4444" : value > 60 ? "#f59e0b" : "#10b981",
		}),
	},
	{
		file: "memory-price-outlook.svg",
		svg: hBarChart({
			title: "Прогноз цен на память PC DRAM по кварталам",
			subtitle:
				"TrendForce, октябрь–ноябрь 2026. Среднее значение диапазона; справа — исходный интервал",
			rows: memoryOutlook,
			unit: "%",
			colorBy: (value) =>
				value > 10 ? "#ef4444" : value > 4 ? "#f59e0b" : "#10b981",
		}),
	},
	{
		file: "ssd-streaming-throughput.svg",
		svg: hBarChart({
			title: "Что даёт SSD-стриминг: измеренная скорость",
			subtitle:
				"Decode, токен/с. Модель не влезает в VRAM; experts читаются с NVMe или из RAM",
			rows: ssdThroughput,
			signed: false,
			colorBy: (value) =>
				value >= 30 ? "#10b981" : value >= 10 ? "#f59e0b" : "#ef4444",
		}),
	},
	{
		file: "nvme-bandwidth-ceiling.svg",
		svg: lineChart({
			title: "Потолок SSD-стриминга: байт на токен против скорости",
			subtitle:
				"Теоретический максимум = пропускная способность NVMe ÷ байт, читаемых на токен",
			series: nvmeCeiling,
			decimals: 1,
		}),
	},
];

const main = (): void => {
	fs.mkdirSync(IMG_DIR, { recursive: true });
	for (const chart of charts) {
		fs.writeFileSync(path.join(IMG_DIR, chart.file), chart.svg, "utf-8");
		console.log(`✓ ${chart.file}  (${chart.svg.length} bytes)`);
	}
};

main();
