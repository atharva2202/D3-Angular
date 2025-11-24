import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * BaseStatisticalChart - Base class for statistical/distribution charts
 * Covers: Histogram, BoxPlot, ScatterPlot
 */
export abstract class BaseStatisticalChart extends BaseChartRenderer {
  protected margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };

  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, {
      margin: { top: 40, right: 80, bottom: 40, left: 50 },
      ...options,
    });
    this.margin = this.options.margin as any;
  }
}

/**
 * HistogramChart - Histogram for distribution visualization
 */
export class HistogramChart extends BaseStatisticalChart {
  render(data: number[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const plotMultiplier = this.getPlotAreaMultiplier();
    const plotWidth =
      (this.options.width - this.margin.left - this.margin.right) *
      plotMultiplier;
    const plotHeight =
      (this.options.height - this.margin.top - this.margin.bottom) *
      plotMultiplier;

    const plotX =
      this.margin.left +
      (this.options.width - this.margin.left - this.margin.right - plotWidth) /
        2;
    const plotY =
      this.margin.top +
      (this.options.height -
        this.margin.top -
        this.margin.bottom -
        plotHeight) /
        2;

    const plotGroup = this.svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // X scale
    const x = d3
      .scaleLinear()
      .domain([d3.min(data) as number, d3.max(data) as number])
      .range([0, plotWidth])
      .nice();

    // Generate bins
    const histogram = d3
      .histogram()
      .domain(x.domain() as [number, number])
      .thresholds(x.ticks(10));

    const bins = histogram(data);

    // Y scale
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(bins, (d) => d.length) as number])
      .range([plotHeight, 0])
      .nice();

    const color = this.getColorScale(bins.length);

    // Draw bars
    const bars = plotGroup
      .selectAll('rect')
      .data(bins)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.x0 as number)!)
      .attr('y', (d) => y(d.length))
      .attr('width', (d) => x(d.x1 as number)! - x(d.x0 as number)! - 1)
      .attr('height', (d) => plotHeight - y(d.length))
      .attr('fill', (_, i) => color(i.toString()))
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      bars
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formatted = this.formatTooltipValue(d.length);
          this.tooltip!.style('opacity', 1).html(
            `<div><strong>Range:</strong> ${d.x0.toFixed(2)} - ${d.x1.toFixed(
              2
            )}</div><div><strong>Count:</strong> ${formatted}</div>`
          );
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }
  }
}

/**
 * ScatterPlotChart - Scatter plot visualization
 */
export class ScatterPlotChart extends BaseStatisticalChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const plotMultiplier = this.getPlotAreaMultiplier();
    const plotWidth =
      (this.options.width - this.margin.left - this.margin.right) *
      plotMultiplier;
    const plotHeight =
      (this.options.height - this.margin.top - this.margin.bottom) *
      plotMultiplier;

    const plotX =
      this.margin.left +
      (this.options.width - this.margin.left - this.margin.right - plotWidth) /
        2;
    const plotY =
      this.margin.top +
      (this.options.height -
        this.margin.top -
        this.margin.bottom -
        plotHeight) /
        2;

    const plotGroup = this.svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    const x = d3
      .scaleLinear()
      .domain([
        d3.min(data, (d) => d.x) as number,
        d3.max(data, (d) => d.x) as number,
      ])
      .nice()
      .range([0, plotWidth]);

    const y = d3
      .scaleLinear()
      .domain([
        d3.min(data, (d) => d.y) as number,
        d3.max(data, (d) => d.y) as number,
      ])
      .nice()
      .range([plotHeight, 0]);

    const color = this.getColorScale(data.length);

    // Draw circles
    const circles = plotGroup
      .selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d) => x(d.x))
      .attr('cy', (d) => y(d.y))
      .attr('r', 5)
      .attr('fill', (_, i) => color(i.toString()))
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      circles
        .on('mouseover', (event: MouseEvent, d: any) => {
          const xVal = this.formatTooltipValue(d.x);
          const yVal = this.formatTooltipValue(d.y);
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>X:</strong> ${xVal}</div>
            <div><strong>Y:</strong> ${yVal}</div>
          `);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));
  }
}

/**
 * BubbleChart - Bubble chart visualization
 */
export class BubbleChart extends BaseStatisticalChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const plotMultiplier = this.getPlotAreaMultiplier();
    const plotWidth =
      (this.options.width - this.margin.left - this.margin.right) *
      plotMultiplier;
    const plotHeight =
      (this.options.height - this.margin.top - this.margin.bottom) *
      plotMultiplier;

    const plotX =
      this.margin.left +
      (this.options.width - this.margin.left - this.margin.right - plotWidth) /
        2;
    const plotY =
      this.margin.top +
      (this.options.height -
        this.margin.top -
        this.margin.bottom -
        plotHeight) /
        2;

    const plotGroup = this.svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    const x = d3
      .scaleLinear()
      .domain([
        d3.min(data, (d) => d.x) as number,
        d3.max(data, (d) => d.x) as number,
      ])
      .nice()
      .range([0, plotWidth]);

    const y = d3
      .scaleLinear()
      .domain([
        d3.min(data, (d) => d.y) as number,
        d3.max(data, (d) => d.y) as number,
      ])
      .nice()
      .range([plotHeight, 0]);

    const size = d3
      .scaleLinear()
      .domain([
        d3.min(data, (d) => d.size || 1) as number,
        d3.max(data, (d) => d.size || 100) as number,
      ])
      .range([5, 20]);

    const color = this.getColorScale(data.length);

    // Draw circles
    const bubbles = plotGroup
      .selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d) => x(d.x))
      .attr('cy', (d) => y(d.y))
      .attr('r', (d) => size(d.size || 1))
      .attr('fill', (_, i) => color(i.toString()))
      .style('opacity', 0.7)
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      bubbles
        .on('mouseover', (event: MouseEvent, d: any) => {
          const xVal = this.formatTooltipValue(d.x);
          const yVal = this.formatTooltipValue(d.y);
          const sizeVal = this.formatTooltipValue(d.size || 0);
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>X:</strong> ${xVal}</div>
            <div><strong>Y:</strong> ${yVal}</div>
            <div><strong>Size:</strong> ${sizeVal}</div>
          `);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));
  }
}
