import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * Stacked Column Chart - displays multiple data series stacked on top of each other
 */
export class StackedColumnChart extends BaseChartRenderer {
  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
  }

  public render(data: any): void {
    this.clearChart();

    const container = d3.select(this.container);
    const { width, height } = this.options;

    const svg = container
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const margin = { top: 20, right: 20, bottom: 30, left: 60 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Sample data if not provided
    const categories = data?.categories || ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
    const series = data?.series || [
      { name: 'Series A', values: [30, 50, 70, 40, 60] },
      { name: 'Series B', values: [20, 30, 40, 20, 30] },
      { name: 'Series C', values: [10, 20, 15, 25, 10] },
    ];

    // Prepare stacked data
    const stackedData = categories.map((cat: string, idx: number) => {
      const obj: any = { category: cat };
      let sum = 0;
      series.forEach((s: any) => {
        obj[s.name] = s.values[idx];
        obj[`${s.name}_start`] = sum;
        sum += s.values[idx];
      });
      obj.total = sum;
      return obj;
    });

    const xScale = d3
      .scaleBand()
      .domain(categories)
      .range([0, plotWidth])
      .padding(0.3);

    const maxValue = d3.max(stackedData, (d: any) => d.total) as number;

    const yScale = d3
      .scaleLinear()
      .domain([0, maxValue])
      .range([plotHeight, 0]);

    const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

    // Draw stacked bars
    series.forEach((s: any, seriesIdx: number) => {
      g.selectAll(`.bar-${seriesIdx}`)
        .data(stackedData)
        .enter()
        .append('rect')
        .attr('class', `bar-${seriesIdx}`)
        .attr('x', (d: any) => xScale(d.category) as number)
        .attr('y', (d: any) => yScale(d[`${s.name}_start`] + d[s.name]))
        .attr('width', xScale.bandwidth())
        .attr(
          'height',
          (d: any) =>
            yScale(d[`${s.name}_start`]) -
            yScale(d[`${s.name}_start`] + d[s.name])
        )
        .style('fill', colorScale(String(seriesIdx)))
        .style('stroke', '#fff')
        .style('stroke-width', 1);
    });

    // Add axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g').attr('transform', `translate(0,${plotHeight})`).call(xAxis);

    g.append('g').call(yAxis);

    // Add legend
    const legend = g
      .append('g')
      .attr('transform', `translate(${plotWidth - 150}, 0)`)
      .selectAll('.legend-item')
      .data(series)
      .enter()
      .append('g')
      .attr('class', 'legend-item')
      .attr('transform', (d: any, i: number) => `translate(0, ${i * 20})`);

    legend
      .append('rect')
      .attr('width', 15)
      .attr('height', 15)
      .style('fill', (d: any, i: number) => colorScale(String(i)))
      .on('mouseover', (event: any, d: any) => {
        if (this.options.tooltip?.enabled) {
          const tooltip = d3
            .select(this.container.parentElement)
            .append('div')
            .style('position', 'absolute')
            .style('background', this.options.tooltip.bgColor || '#f0f0f0')
            .style('padding', '8px')
            .style('border-radius', '4px')
            .style('font-size', `${this.options.tooltip.fontSize}px`)
            .text(d.name)
            .style('left', `${event.pageX}px`)
            .style('top', `${event.pageY}px`);
        }
      });

    legend
      .append('text')
      .attr('x', 20)
      .attr('y', 12)
      .style('font-size', '12px')
      .text((d: any) => d.name);

    this.renderTitle();
    this.renderSubtitle();
  }
}
