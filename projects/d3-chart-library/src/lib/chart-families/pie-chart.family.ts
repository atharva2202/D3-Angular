import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * BasePieChart - Base class for all pie-based charts
 * Covers: Pie, Donut, Sunburst
 */
export abstract class BasePieChart extends BaseChartRenderer {
  protected innerRadius: number = 0; // 0 for pie, > 0 for donut

  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
  }

  /**
   * Render pie/donut chart
   */
  protected renderPie(data: number[], labels: string[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const baseRadius =
      Math.min(this.options.width, this.options.height) / 2 - 30;
    const radius = baseRadius * this.getPlotAreaMultiplier();

    const g = this.svg
      .append('g')
      .attr(
        'transform',
        `translate(${this.options.width / 2}, ${this.options.height / 2 + 20})`
      );

    const color = this.getColorScale(data.length);

    const pie = d3.pie().value((d: any) => d);
    const arcs = pie(data);

    const arcGenerator = d3
      .arc()
      .innerRadius(this.innerRadius)
      .outerRadius(radius);

    const paths = g
      .selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('d', arcGenerator as any)
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Apply colors and highlighting
    paths.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.shouldHighlight(d.data, i, data);

      if (shouldHighlight) {
        const styles = this.getHighlightStyles();
        Object.keys(styles).forEach((key) => {
          element.style(key, styles[key]);
        });

        if (this.options.highlight?.animationEnabled) {
          element
            .transition()
            .duration(800)
            .ease(d3.easeBounce)
            .attr('transform', 'scale(1.1)')
            .transition()
            .duration(400)
            .attr('transform', 'scale(1.0)');

          const pulseAnimation = () => {
            element
              .transition()
              .duration(1500)
              .ease(d3.easeSinInOut)
              .style('opacity', 0.7)
              .transition()
              .duration(1500)
              .ease(d3.easeSinInOut)
              .style('opacity', 1.0)
              .on('end', pulseAnimation);
          };
          pulseAnimation();
        }
      } else {
        element.attr('fill', color(i.toString()));
      }
    });

    // Tooltip
    if (this.options.tooltip?.enabled && this.tooltip) {
      paths
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.formatTooltipValue(d.data);
          const percentage = ((d.data / d3.sum(data)) * 100).toFixed(
            this.options.tooltip?.decimalPlaces
          );
          const isHighlighted = this.shouldHighlight(
            d.data,
            arcs.indexOf(d),
            data
          );

          let tooltipContent = `
            <div><strong>Label:</strong> ${labels[arcs.indexOf(d)]}</div>
            <div><strong>Value:</strong> ${formattedValue}</div>
            <div><strong>Percentage:</strong> ${percentage}%</div>
          `;

          if (isHighlighted && this.options.highlight?.enabled) {
            tooltipContent += `<div style="color: ${this.options.highlight.color}; font-weight: bold;">⚡ Highlighted</div>`;
          }

          this.tooltip!.style('opacity', 1).html(tooltipContent);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', event.pageX + 15 + 'px').style(
            'top',
            event.pageY - 10 + 'px'
          );
        })
        .on('mouseout', () => {
          this.tooltip!.style('opacity', 0);
        });
    }

    // Data labels
    if (this.options.dataLabels?.enabled) {
      g.selectAll('text.data-label')
        .data(arcs)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('transform', (d: any) => `translate(${arcGenerator.centroid(d)})`)
        .attr('text-anchor', 'middle')
        .style('font-family', this.options.dataLabels.fontFamily)
        .style('font-size', `${this.options.dataLabels.fontSize}px`)
        .style('fill', this.options.dataLabels.color)
        .style('font-weight', this.options.dataLabels.bold ? 'bold' : 'normal')
        .style(
          'font-style',
          this.options.dataLabels.italic ? 'italic' : 'normal'
        )
        .style(
          'text-decoration',
          this.options.dataLabels.underline ? 'underline' : 'none'
        )
        .text((d: any) => this.formatTooltipValue(d.data));
    }

    // Legend
    if (this.options.legend?.enabled) {
      const plotMultiplier = this.getPlotAreaMultiplier();
      const legendX =
        plotMultiplier > 1 ? this.options.width - 80 : this.options.width - 100;
      this.renderLegend(labels, color, { x: legendX, y: 60 });
    }
  }
}

/**
 * PieChart - Standard Pie Chart
 */
export class PieChart extends BasePieChart {
  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
    this.innerRadius = 0;
  }

  render(data: any[]): void {
    const values = data.map((d: any) => d.value || d.y);
    const labels = data.map((d: any) => d.label || d.x);
    this.renderPie(values, labels);
  }
}

/**
 * DonutChart - Donut Chart (Pie with inner radius)
 */
export class DonutChart extends BasePieChart {
  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
  }

  render(data: any[]): void {
    const values = data.map((d: any) => d.value || d.y);
    const labels = data.map((d: any) => d.label || d.x);
    const baseRadius =
      Math.min(this.options.width, this.options.height) / 2 - 30;
    this.innerRadius = baseRadius * 0.5; // Half of radius for donut effect
    this.renderPie(values, labels);
  }
}
