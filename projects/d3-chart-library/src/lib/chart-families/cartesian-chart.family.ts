import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * BaseCartesianChart - Base class for all cartesian coordinate charts
 * Covers: Column, Bar, Area, Line-based charts
 */
export abstract class BaseCartesianChart extends BaseChartRenderer {
  protected margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  protected plotWidth: number = 0;
  protected plotHeight: number = 0;

  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, {
      margin: { top: 40, right: 120, bottom: 40, left: 50 },
      ...options,
    });
    this.margin = this.options.margin as any;
  }

  /**
   * Calculate plot dimensions with plot area multiplier
   */
  protected calculatePlotDimensions(): { x: number; y: number } {
    const plotMultiplier = this.getPlotAreaMultiplier();

    this.plotWidth =
      (this.options.width - this.margin.left - this.margin.right) *
      plotMultiplier;
    this.plotHeight =
      (this.options.height - this.margin.top - this.margin.bottom) *
      plotMultiplier;

    const plotX =
      this.margin.left +
      (this.options.width -
        this.margin.left -
        this.margin.right -
        this.plotWidth) /
        2;
    const plotY =
      this.margin.top +
      (this.options.height -
        this.margin.top -
        this.margin.bottom -
        this.plotHeight) /
        2;

    return { x: plotX, y: plotY };
  }

  /**
   * Setup axes group
   */
  protected createPlotGroup(svg: any, plotX: number, plotY: number): any {
    return svg.append('g').attr('transform', `translate(${plotX}, ${plotY})`);
  }

  /**
   * Render X axis with band scale
   */
  protected renderXAxisBand(plotGroup: any, x: any, labels: string[]): void {
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${this.plotHeight})`)
      .call(d3.axisBottom(x).tickFormat((d: any) => labels[+d] || d));
  }

  /**
   * Render X axis with linear scale
   */
  protected renderXAxisLinear(plotGroup: any, x: any): void {
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${this.plotHeight})`)
      .call(d3.axisBottom(x));
  }

  /**
   * Render Y axis
   */
  protected renderYAxis(plotGroup: any, y: any): void {
    plotGroup.append('g').call(d3.axisLeft(y));
  }

  /**
   * Add tooltip event listeners
   */
  protected addTooltipListeners(
    selection: any,
    data: any[],
    formatter: (d: any) => string
  ): void {
    if (!this.options.tooltip?.enabled || !this.tooltip) return;

    selection
      .on('mouseover', (event: MouseEvent, d: any) => {
        const content = formatter(d);
        this.tooltip!.style('opacity', 1).html(content);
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

  /**
   * Apply colors to selection
   */
  protected applyColors(selection: any, data: any[], colorScale: any): void {
    selection.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.shouldHighlight(
        d.value || d.y || d,
        i,
        data.map((item) => item.value || item.y || item)
      );

      if (shouldHighlight) {
        const styles = this.getHighlightStyles();
        Object.keys(styles).forEach((key) => {
          element.style(key, styles[key]);
        });

        if (this.options.highlight?.animationEnabled) {
          element
            .transition()
            .duration(1000)
            .ease(d3.easeBounce)
            .style('opacity', 0.8)
            .transition()
            .duration(500)
            .style('opacity', 1.0);
        }
      } else {
        element.attr('fill', colorScale(i.toString()));
      }
    });
  }
}

/**
 * ColumnChart - Vertical Column Chart
 */
export class ColumnChart extends BaseCartesianChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const values = data.map((d) => d.value || d.y);
    const labels = data.map(
      (d) => d.label || d.x || String(values.indexOf(d.value || d.y))
    );

    const plotPos = this.calculatePlotDimensions();
    const plotGroup = this.createPlotGroup(this.svg, plotPos.x, plotPos.y);

    // Scales
    const x = d3
      .scaleBand()
      .domain(values.map((_, i) => i.toString()))
      .range([0, this.plotWidth])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(values) as number])
      .nice()
      .range([this.plotHeight, 0]);

    const color = this.getColorScale(values.length);

    // Draw bars
    const bars = plotGroup
      .selectAll('rect')
      .data(values)
      .enter()
      .append('rect')
      .attr('x', (_, i) => x(i.toString())!)
      .attr('y', (d: number) => y(d))
      .attr('height', (d: number) => y(0) - y(d))
      .attr('width', x.bandwidth())
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    this.applyColors(bars, data, color);

    // Tooltips
    this.addTooltipListeners(bars, values, (d: number) => {
      const index = values.indexOf(d);
      const formattedValue = this.formatTooltipValue(d);
      const percentage = ((d / (d3.max(values) as number)) * 100).toFixed(
        this.options.tooltip?.decimalPlaces
      );
      return `
        <div><strong>Category:</strong> ${labels[index]}</div>
        <div><strong>Value:</strong> ${formattedValue}</div>
        <div><strong>% of Max:</strong> ${percentage}%</div>
      `;
    });

    // Axes
    this.renderXAxisBand(plotGroup, x, labels);
    this.renderYAxis(plotGroup, y);

    // Data labels
    if (this.options.dataLabels?.enabled) {
      const config = this.options.dataLabels;
      plotGroup
        .selectAll('text.data-label')
        .data(values)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (_, i) => x(i.toString())! + x.bandwidth() / 2)
        .attr('y', (d: number) => y(d) - 5)
        .attr('text-anchor', 'middle')
        .style('font-family', config.fontFamily)
        .style('font-size', `${config.fontSize}px`)
        .style('fill', config.color)
        .style('font-weight', config.bold ? 'bold' : 'normal')
        .text((d: number) => this.formatTooltipValue(d));
    }

    // Legend
    if (this.options.legend?.enabled) {
      this.renderLegend(labels, color, {
        x: this.options.width - 100,
        y: this.margin.top,
      });
    }
  }
}

/**
 * BarChart - Horizontal Bar Chart
 */
export class BarChart extends BaseCartesianChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const values = data.map((d) => d.value || d.y);
    const labels = data.map(
      (d) => d.label || d.x || String(values.indexOf(d.value || d.y))
    );

    const plotPos = this.calculatePlotDimensions();
    const plotGroup = this.createPlotGroup(this.svg, plotPos.x, plotPos.y);

    // Scales (x = value axis, y = category axis)
    const x = d3
      .scaleLinear()
      .domain([0, d3.max(values) as number])
      .nice()
      .range([0, this.plotWidth]);

    const y = d3
      .scaleBand()
      .domain(values.map((_, i) => i.toString()))
      .range([0, this.plotHeight])
      .padding(0.2);

    const color = this.getColorScale(values.length);

    // Draw bars
    const bars = plotGroup
      .selectAll('rect')
      .data(values)
      .enter()
      .append('rect')
      .attr('y', (_, i) => y(i.toString())!)
      .attr('x', 0)
      .attr('height', y.bandwidth())
      .attr('width', (d: number) => x(d))
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    this.applyColors(bars, data, color);

    // Tooltips
    this.addTooltipListeners(bars, values, (d: number) => {
      const index = values.indexOf(d);
      const formattedValue = this.formatTooltipValue(d);
      const percentage = ((d / (d3.max(values) as number)) * 100).toFixed(
        this.options.tooltip?.decimalPlaces
      );
      return `
        <div><strong>Category:</strong> ${labels[index]}</div>
        <div><strong>Value:</strong> ${formattedValue}</div>
        <div><strong>% of Max:</strong> ${percentage}%</div>
      `;
    });

    // Axes
    this.renderXAxisLinear(plotGroup, x);
    plotGroup
      .append('g')
      .call(d3.axisLeft(y).tickFormat((d: any) => labels[+d]));

    // Data labels
    if (this.options.dataLabels?.enabled) {
      const config = this.options.dataLabels;
      plotGroup
        .selectAll('text.data-label')
        .data(values)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (d: number) => x(d) + 5)
        .attr('y', (_, i) => y(i.toString())! + y.bandwidth() / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', 'start')
        .style('font-family', config.fontFamily)
        .style('font-size', `${config.fontSize}px`)
        .style('fill', config.color)
        .text((d: number) => this.formatTooltipValue(d));
    }

    // Legend
    if (this.options.legend?.enabled) {
      this.renderLegend(labels, color, {
        x: this.options.width - 100,
        y: this.margin.top,
      });
    }
  }
}

/**
 * AreaChart - Area Chart with line
 */
export class AreaChart extends BaseCartesianChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const plotPos = this.calculatePlotDimensions();
    const plotGroup = this.createPlotGroup(this.svg, plotPos.x, plotPos.y);

    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.x) as [number, number])
      .range([0, this.plotWidth]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.y) as number])
      .nice()
      .range([this.plotHeight, 0]);

    const color =
      this.options.dataColors?.enabled && this.options.dataColors.colors.length
        ? this.options.dataColors.colors[0]
        : '#007bff';

    // Area generator
    const areaGenerator = d3
      .area()
      .x((d) => x(d.x))
      .y0(this.plotHeight)
      .y1((d) => y(d.y))
      .curve(d3.curveMonotoneX);

    plotGroup
      .append('path')
      .datum(data)
      .attr('fill', color)
      .attr('opacity', 0.6)
      .attr('d', areaGenerator as any);

    // Line generator
    const lineGenerator = d3
      .line()
      .x((d) => x(d.x))
      .y((d) => y(d.y))
      .curve(d3.curveMonotoneX);

    plotGroup
      .append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 2)
      .attr('d', lineGenerator as any);

    // Axes
    this.renderXAxisLinear(plotGroup, x);
    this.renderYAxis(plotGroup, y);

    // Legend
    if (this.options.legend?.enabled) {
      const colorScale = this.getColorScale(1);
      this.renderLegend(['Area'], colorScale, {
        x: this.options.width - 100,
        y: this.margin.top,
      });
    }
  }
}
