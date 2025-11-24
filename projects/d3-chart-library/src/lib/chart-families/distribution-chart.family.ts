import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * Box Plot Chart - displays quartile distribution of data
 */
export class BoxPlotChart extends BaseChartRenderer {
  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
  }

  public render(data: any[]): void {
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
    const boxData =
      data && data.length > 0
        ? data
        : [
            { group: 'A', values: [10, 20, 30, 40, 50, 60, 70] },
            { group: 'B', values: [15, 25, 35, 45, 55, 65, 75] },
          ];

    const yScale = d3.scaleLinear().domain([0, 100]).range([plotHeight, 0]);

    const xScale = d3
      .scaleBand()
      .domain(boxData.map((d: any) => d.group))
      .range([0, plotWidth])
      .padding(0.2);

    // Draw boxes for each group
    boxData.forEach((group: any, idx: number) => {
      const values = group.values.sort((a: number, b: number) => a - b);
      const q1 = values[Math.floor(values.length * 0.25)];
      const q2 = values[Math.floor(values.length * 0.5)];
      const q3 = values[Math.floor(values.length * 0.75)];
      const min = d3.min(values);
      const max = d3.max(values);

      const x =
        (xScale(group.group) as number) + (xScale.bandwidth() as number) / 2;

      // Draw whiskers
      g.append('line')
        .attr('x1', x)
        .attr('x2', x)
        .attr('y1', yScale(min as number))
        .attr('y2', yScale(max as number))
        .style('stroke', '#999')
        .style('stroke-width', 1);

      // Draw box
      g.append('rect')
        .attr('x', (xScale(group.group) as number) + 5)
        .attr('y', yScale(q3 as number))
        .attr('width', (xScale.bandwidth() as number) - 10)
        .attr('height', yScale(q1 as number) - yScale(q3 as number))
        .style('fill', '#69b3a2')
        .style('stroke', '#000');

      // Draw median line
      g.append('line')
        .attr('x1', xScale(group.group) as number)
        .attr(
          'x2',
          (xScale(group.group) as number) + (xScale.bandwidth() as number)
        )
        .attr('y1', yScale(q2 as number))
        .attr('y2', yScale(q2 as number))
        .style('stroke', '#000')
        .style('stroke-width', 2);
    });

    // Add axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g').attr('transform', `translate(0,${plotHeight})`).call(xAxis);

    g.append('g').call(yAxis);

    this.renderTitle();
    this.renderSubtitle();
  }
}
