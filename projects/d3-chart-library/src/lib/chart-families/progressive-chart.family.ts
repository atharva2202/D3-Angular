import * as d3 from 'd3';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * BaseFunnelChart - Base class for progressive flow charts
 * Covers: Funnel, Waterfall
 */
export abstract class BaseProgressiveChart extends BaseChartRenderer {
  protected margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };

  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, {
      margin: { top: 40, right: 120, bottom: 40, left: 50 },
      ...options,
    });
    this.margin = this.options.margin as any;
  }
}

/**
 * FunnelChart - Funnel visualization
 */
export class FunnelChart extends BaseProgressiveChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const values = data.map((d) => d.value || d.y);
    const labels = data.map((d) => d.label || d.x);
    const total = d3.sum(values);

    const plotMultiplier = this.getPlotAreaMultiplier();
    const funnelWidth = (this.options.width - 100) * plotMultiplier;
    const funnelHeight = (this.options.height - 100) * plotMultiplier;
    const xOffset = (this.options.width - funnelWidth) / 2;
    const yOffset = 50;

    const color = this.getColorScale(values.length);

    const g = this.svg
      .append('g')
      .attr('transform', `translate(${xOffset}, ${yOffset})`);

    // Build trapezoids
    const funnelStepHeight = funnelHeight / values.length;
    const paths: any[] = [];

    values.forEach((d, i) => {
      const topWidth =
        i === 0 ? funnelWidth : (values[i - 1] / values[0]) * funnelWidth;
      const bottomWidth = (d / values[0]) * funnelWidth;

      const xTop = (funnelWidth - topWidth) / 2;
      const xBottom = (funnelWidth - bottomWidth) / 2;
      const y = i * funnelStepHeight;

      const points = [
        [xTop, y],
        [xTop + topWidth, y],
        [xBottom + bottomWidth, y + funnelStepHeight],
        [xBottom, y + funnelStepHeight],
      ];

      paths.push({ points, value: d, label: labels[i], index: i });
    });

    const funnel = g
      .selectAll('polygon')
      .data(paths)
      .enter()
      .append('polygon')
      .attr('points', (d) => d.points.map((p) => p.join(',')).join(' '))
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Apply colors
    funnel.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.shouldHighlight(d.value, i, values);

      if (shouldHighlight) {
        const styles = this.getHighlightStyles();
        Object.keys(styles).forEach((key) => element.style(key, styles[key]));
      } else {
        element.attr('fill', color(i.toString()));
      }
    });

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      funnel
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.formatTooltipValue(d.value);
          const percentage = ((d.value / total) * 100).toFixed(
            this.options.tooltip?.decimalPlaces
          );
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>Stage:</strong> ${d.label}</div>
            <div><strong>Value:</strong> ${formattedValue}</div>
            <div><strong>% of Total:</strong> ${percentage}%</div>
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
        .data(paths)
        .enter()
        .append('text')
        .attr('x', (d) => {
          const topWidth =
            d.index === 0
              ? funnelWidth
              : (values[d.index - 1] / values[0]) * funnelWidth;
          const bottomWidth = (d.value / values[0]) * funnelWidth;
          const avgWidth = (topWidth + bottomWidth) / 2;
          return funnelWidth / 2;
        })
        .attr('y', (d, i) => i * funnelStepHeight + funnelStepHeight / 2)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .style('font-family', config.fontFamily)
        .style('font-size', `${config.fontSize}px`)
        .style('fill', config.color)
        .style('pointer-events', 'none')
        .text((d) => d.value);
    }

    // Legend
    if (this.options.legend?.enabled) {
      this.renderLegend(labels, color, { x: this.options.width - 120, y: 60 });
    }
  }
}

/**
 * WaterfallChart - Waterfall visualization
 */
export class WaterfallChart extends BaseProgressiveChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const baseMargin = this.margin;
    const plotMultiplier = this.getPlotAreaMultiplier();

    const plotWidth =
      (this.options.width - baseMargin.left - baseMargin.right) *
      plotMultiplier;
    const plotHeight =
      (this.options.height - baseMargin.top - baseMargin.bottom) *
      plotMultiplier;

    const plotX =
      baseMargin.left +
      (this.options.width - baseMargin.left - baseMargin.right - plotWidth) / 2;
    const plotY =
      baseMargin.top +
      (this.options.height - baseMargin.top - baseMargin.bottom - plotHeight) /
        2;

    const plotGroup = this.svg!.append('g').attr(
      'transform',
      `translate(${plotX}, ${plotY})`
    );

    // Compute cumulative values
    let cumulative = 0;
    const waterfallData: any[] = data.map((d: any) => {
      const start = cumulative;
      cumulative += d.value;
      return { ...d, start, end: cumulative };
    });

    // Add total bar
    const totalValue = waterfallData[waterfallData.length - 1].end;
    waterfallData.push({
      label: 'Total',
      value: totalValue,
      start: 0,
      end: totalValue,
      isTotal: true,
    });

    // Scales
    const x = d3
      .scaleBand()
      .domain(waterfallData.map((d) => d.label))
      .range([0, plotWidth])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(waterfallData, (d) => d.end)! * 1.1])
      .nice()
      .range([plotHeight, 0]);

    const color = (d: any) => {
      if (d.isTotal) return '#007bff';
      return d.value >= 0 ? '#28a745' : '#dc3545';
    };

    // Draw bars
    plotGroup
      .selectAll('rect')
      .data(waterfallData)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.label)!)
      .attr('y', (d) => y(Math.max(d.start, d.end)))
      .attr('height', (d) => Math.abs(y(d.start) - y(d.end)))
      .attr('width', x.bandwidth())
      .attr('fill', (d: any) => color(d))
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      plotGroup
        .selectAll('rect')
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.formatTooltipValue(Math.abs(d.value));
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>${d.label}</strong></div>
            <div><strong>Value:</strong> ${
              d.value >= 0 ? '+' : ''
            }${formattedValue}</div>
            <div><strong>Total:</strong> ${formattedValue}</div>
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
  }
}

/**
 * ParetoChart - Pareto/80-20 visualization
 */
export class ParetoChart extends BaseProgressiveChart {
  render(data: any[]): void {
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    if (!this.svg) return;

    const sortedData = [...data].sort(
      (a, b) => (b.value || b.y) - (a.value || a.y)
    );
    const total = d3.sum(sortedData, (d) => d.value || d.y);

    let cumulative = 0;
    const cumulativeData = sortedData.map((d) => {
      cumulative += d.value || d.y;
      return { ...d, cumulative: (cumulative / total) * 100 };
    });

    const baseMargin = this.margin;
    const plotMultiplier = this.getPlotAreaMultiplier();

    const plotWidth =
      (this.options.width - baseMargin.left - baseMargin.right) *
      plotMultiplier;
    const plotHeight =
      (this.options.height - baseMargin.top - baseMargin.bottom) *
      plotMultiplier;

    const plotX =
      baseMargin.left +
      (this.options.width - baseMargin.left - baseMargin.right - plotWidth) / 2;
    const plotY =
      baseMargin.top +
      (this.options.height - baseMargin.top - baseMargin.bottom - plotHeight) /
        2;

    const plotGroup = this.svg!.append('g').attr(
      'transform',
      `translate(${plotX}, ${plotY})`
    );

    // Scales
    const x = d3
      .scaleBand()
      .domain(cumulativeData.map((d) => d.label || d.x))
      .range([0, plotWidth])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(cumulativeData, (d) => d.value || d.y) as number])
      .nice()
      .range([plotHeight, 0]);

    const yRight = d3.scaleLinear().domain([0, 100]).range([plotHeight, 0]);

    const color = this.getColorScale(cumulativeData.length);

    // Bars
    const bars = plotGroup
      .selectAll('rect')
      .data(cumulativeData)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.label || d.x)!)
      .attr('y', (d) => y(d.value || d.y))
      .attr('width', x.bandwidth())
      .attr('height', (d) => plotHeight - y(d.value || d.y))
      .attr('fill', (_, i) => color(i.toString()))
      .style('cursor', this.options.tooltip?.enabled ? 'pointer' : 'default');

    // Line (cumulative percentage)
    const lineGenerator = d3
      .line()
      .x((d) => x(d.label || d.x)! + x.bandwidth() / 2)
      .y((d) => yRight(d.cumulative));

    plotGroup
      .append('path')
      .datum(cumulativeData)
      .attr('fill', 'none')
      .attr('stroke', '#ff0000')
      .attr('stroke-width', 2)
      .attr('d', lineGenerator as any);

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x).tickFormat((d: any) => d));

    plotGroup.append('g').call(d3.axisLeft(y));

    plotGroup
      .append('g')
      .attr('transform', `translate(${plotWidth},0)`)
      .call(
        d3
          .axisRight(yRight)
          .ticks(5)
          .tickFormat((d) => d + '%')
      );

    // Tooltips
    if (this.options.tooltip?.enabled && this.tooltip) {
      bars
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.formatTooltipValue(d.value || d.y);
          this.tooltip!.style('opacity', 1).html(`
          <div><strong>${d.label || d.x}</strong></div>
          <div>Value: ${formattedValue}</div>
          <div>Cumulative: ${d.cumulative.toFixed(2)}%</div>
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
  }
}
