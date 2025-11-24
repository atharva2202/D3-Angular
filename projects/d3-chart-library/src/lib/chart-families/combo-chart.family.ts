import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * Combination Chart - combines column and line chart on the same plot
 */
export class CombinationChart extends BaseChartRenderer {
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
    const columnData = data?.columnData || [30, 50, 70, 40, 60];
    const lineData = data?.lineData || [25, 55, 65, 35, 75];

    const xScale = d3
      .scaleBand()
      .domain(categories)
      .range([0, plotWidth])
      .padding(0.3);

    const yScale = d3.scaleLinear().domain([0, 100]).range([plotHeight, 0]);

    // Draw columns
    g.selectAll('.column')
      .data(columnData)
      .enter()
      .append('rect')
      .attr('class', 'column')
      .attr('x', (d: any, i: number) => (xScale(categories[i]) as number) + 5)
      .attr('y', (d: number) => yScale(d))
      .attr('width', (xScale.bandwidth() as number) - 10)
      .attr('height', (d: number) => plotHeight - yScale(d))
      .style('fill', '#69b3a2')
      .on('mouseover', (event: any, d: number) => {
        if (this.options.tooltip?.enabled) {
          this.setupTooltip();
          const formatted = this.formatTooltipValue(d);
          this.applyTooltipStyles();
          d3.select('.chart-tooltip')
            .html(`<div><strong>Value:</strong> ${formatted}</div>`)
            .style('left', `${event.pageX + 10}px`)
            .style('top', `${event.pageY + 10}px`)
            .style('opacity', 1);
        }
      })
      .on('mouseout', () => {
        if (this.options.tooltip?.enabled) {
          d3.select('.chart-tooltip').style('opacity', 0);
        }
      });

    // Draw line
    const line = d3
      .line()
      .x(
        (d: any, i: number) =>
          (xScale(categories[i]) as number) + (xScale.bandwidth() as number) / 2
      )
      .y((d: number) => yScale(d));

    g.append('path')
      .datum(lineData)
      .attr('d', line as any)
      .style('stroke', '#ff6b6b')
      .style('stroke-width', 2)
      .style('fill', 'none');

    // Draw line dots
    g.selectAll('.line-dot')
      .data(lineData)
      .enter()
      .append('circle')
      .attr('class', 'line-dot')
      .attr(
        'cx',
        (d: any, i: number) =>
          (xScale(categories[i]) as number) + (xScale.bandwidth() as number) / 2
      )
      .attr('cy', (d: number) => yScale(d))
      .attr('r', 4)
      .style('fill', '#ff6b6b');

    // Add axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g').attr('transform', `translate(0,${plotHeight})`).call(xAxis);

    g.append('g').call(yAxis);

    this.renderTitle();
    this.renderSubtitle();
  }
}
