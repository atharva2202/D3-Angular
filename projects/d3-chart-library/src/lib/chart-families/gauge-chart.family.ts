import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * Solid Gauge Chart - displays a semi-circular gauge with a needle
 */
export class SolidGaugeChart extends BaseChartRenderer {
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

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // Render gauge background (semi-circle)
    const radius = Math.min(width, height) / 2 - 20;
    const arcBackground = d3
      .arc()
      .innerRadius(radius - 30)
      .outerRadius(radius);

    g.append('path')
      .datum({ startAngle: -Math.PI, endAngle: 0 })
      .attr('d', arcBackground as any)
      .style('fill', '#e0e0e0');

    // Sample value (use data[0].value or default)
    const value = data && data[0] ? data[0].value : 75;
    const maxValue = 100;
    const angle = (-Math.PI * (1 - value / maxValue)) as any;

    // Render gauge value arc
    const arcValue = d3
      .arc()
      .innerRadius(radius - 30)
      .outerRadius(radius);

    g.append('path')
      .datum({ startAngle: -Math.PI, endAngle: angle })
      .attr('d', arcValue as any)
      .style('fill', '#4caf50');

    // Render needle
    const needleLength = radius - 40;
    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', needleLength * Math.cos(angle + Math.PI / 2))
      .attr('y2', needleLength * Math.sin(angle + Math.PI / 2))
      .style('stroke', '#000')
      .style('stroke-width', 2);

    // Render center circle (needle pivot)
    g.append('circle').attr('r', 8).style('fill', '#000');

    // Render labels
    g.append('text')
      .attr('y', -radius + 20)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .text('0');

    g.append('text')
      .attr('x', radius - 10)
      .attr('y', 10)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .text('50');

    g.append('text')
      .attr('x', -(radius - 10))
      .attr('y', 10)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .text('100');

    g.append('text')
      .attr('y', 40)
      .attr('text-anchor', 'middle')
      .style('font-size', '24px')
      .style('font-weight', 'bold')
      .text(`${this.formatTooltipValue(value)}%`);

    this.renderTitle();
    this.renderSubtitle();
  }
}
