import { CommonModule } from "@angular/common";
import { Component, Input, inject } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";

import {
	type BarChartSpec,
	barChart,
	type HBarChartSpec,
	hBarChart,
	type LineChartSpec,
	lineChart,
} from "../../../shared/charts/index";

export type ChartSpec = LineChartSpec | BarChartSpec | HBarChartSpec;

/**
 * Renders a chart from the shared chart module.
 *
 * Same code path as the build-time script, so a chart in a template and a chart
 * in a post come from one implementation. The markup is generated from typed
 * specs, never from user input, so it is injected without sanitizing.
 */
@Component({
	selector: "app-chart",
	template: `<figure class="chart">
		<div class="chart-body" [innerHTML]="svg"></div>
		<figcaption *ngIf="caption">{{ caption }}</figcaption>
	</figure>`,
	styleUrl: "./chart.component.css",
	standalone: true,
	imports: [CommonModule],
})
export class ChartComponent {
	private readonly sanitizer = inject(DomSanitizer);

	@Input({ required: true }) spec!: ChartSpec;
	@Input() caption = "";

	get svg() {
		const spec = this.spec;
		const markup =
			"series" in spec
				? lineChart(spec)
				: "legend" in spec
					? barChart(spec)
					: hBarChart(spec);
		return this.sanitizer.bypassSecurityTrustHtml(markup);
	}
}
