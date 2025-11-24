import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * BaseHierarchicalChart - Base class for hierarchical charts
 * Covers: Treemap, Sunburst, etc.
 */
export abstract class BaseHierarchicalChart extends BaseChartRenderer {
  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
  }
}

/**
 * TreemapChart - Treemap visualization
 */
export class TreemapChart extends BaseHierarchicalChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const plotMultiplier = this.getPlotAreaMultiplier();
    const root = d3.hierarchy({ children: data }).sum((d: any) => d.value);

    const treemapLayout = d3
      .treemap()
      .size([
        this.options.width * plotMultiplier,
        this.options.height * plotMultiplier,
      ])
      .padding(2);

    treemapLayout(root);

    const color = this.getColorScale(data.length);

    const g = this.svg
      .append('g')
      .attr(
        'transform',
        `translate(${
          (this.options.width - this.options.width * plotMultiplier) / 2
        }, ${(this.options.height - this.options.height * plotMultiplier) / 2})`
      );

    const nodes = g
      .selectAll('g')
      .data(root.leaves())
      .enter()
      .append('g')
      .attr('transform', (d: any) => `translate(${d.x0},${d.y0})`);

    const rects = nodes
      .append('rect')
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('height', (d: any) => d.y1 - d.y0)
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Apply colors
    rects.each((d: any, i: number, nodesArr: any[]) => {
      const element = d3.select(nodesArr[i]);
      const shouldHighlight = this.shouldHighlight(
        d.data.value,
        i,
        data.map((dd) => dd.value)
      );

      if (shouldHighlight) {
        const styles = this.getHighlightStyles();
        Object.keys(styles).forEach((key) => element.style(key, styles[key]));
      } else {
        element.attr('fill', color(i.toString()));
      }
    });

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      rects
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.formatTooltipValue(d.data.value);
          const percentage = (
            (d.data.value / d3.sum(data, (dd) => dd.value)) *
            100
          ).toFixed(this.options.tooltip?.decimalPlaces);
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>Label:</strong> ${d.data.name}</div>
            <div><strong>Value:</strong> ${formattedValue}</div>
            <div><strong>Percentage:</strong> ${percentage}%</div>
          `);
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
      const config = this.options.dataLabels;
      nodes
        .append('text')
        .attr('x', (d: any) => (d.x1 - d.x0) / 2)
        .attr('y', (d: any) => (d.y1 - d.y0) / 2)
        .attr('text-anchor', 'middle')
        .style('font-family', config.fontFamily)
        .style('font-size', `${config.fontSize}px`)
        .style('fill', config.color)
        .text((d: any) => d.data.value);
    }

    // Legend
    if (this.options.legend?.enabled) {
      this.renderLegend(
        data.map((d) => d.name),
        color,
        { x: this.options.width - 100, y: 60 }
      );
    }
  }
}

/**
 * SunburstChart - Sunburst visualization
 */
export class SunburstChart extends BaseHierarchicalChart {
  render(data: any): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const plotMultiplier = this.getPlotAreaMultiplier();
    const radius =
      (Math.min(this.options.width, this.options.height) / 2 - 30) *
      plotMultiplier;

    const g = this.svg
      .append('g')
      .attr(
        'transform',
        `translate(${this.options.width / 2}, ${this.options.height / 2})`
      );

    const color = this.getColorScale(data.children?.length || 5);

    const root = d3
      .hierarchy(data)
      .sum((d: any) => d.value)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const partition = d3.partition().size([2 * Math.PI, radius]);

    partition(root);

    const arcGenerator = d3
      .arc()
      .startAngle((d: any) => d.x0)
      .endAngle((d: any) => d.x1)
      .innerRadius((d: any) => d.y0)
      .outerRadius((d: any) => d.y1);

    const paths = g
      .selectAll('path')
      .data(root.descendants().filter((d) => d.depth))
      .enter()
      .append('path')
      .attr('d', arcGenerator as any)
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default')
      .attr('fill', (d: any, i: number) => color(i.toString()));

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      paths
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.formatTooltipValue(d.data.value);
          const percentage = ((d.value / root.value) * 100).toFixed(
            this.options.tooltip?.decimalPlaces
          );
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>Label:</strong> ${d.data.name}</div>
            <div><strong>Value:</strong> ${formattedValue}</div>
            <div><strong>Percentage:</strong> ${percentage}%</div>
          `);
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
      const config = this.options.dataLabels;
      g.selectAll('text')
        .data(root.descendants().filter((d) => d.depth && d.y1 - d.y0 > 20))
        .enter()
        .append('text')
        .attr('transform', (d: any) => {
          const angle = (d.x0 + d.x1) / 2;
          const radius = (d.y0 + d.y1) / 2;
          const x = Math.sin(angle) * radius;
          const y = -Math.cos(angle) * radius;
          return `translate(${x},${y})`;
        })
        .attr('text-anchor', 'middle')
        .style('font-family', config.fontFamily)
        .style('font-size', `${config.fontSize}px`)
        .style('fill', config.color)
        .style('pointer-events', 'none')
        .text((d: any) => {
          const arcLength = ((d.x1 - d.x0) * (d.y0 + d.y1)) / 2;
          return arcLength > 30 ? d.data.name : '';
        });
    }

    // Legend
    if (this.options.legend?.enabled) {
      const labels = root.children?.map((c: any) => c.data.name) || [];
      this.renderLegend(labels, color, { x: this.options.width - 100, y: 60 });
    }
  }
}
