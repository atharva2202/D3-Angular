import * as d3 from 'd3';
import { Selection } from 'd3-selection';
import {
  ChartOptions,
  TooltipConfig,
  HighlightConfig,
  DataLabelsConfig,
  LegendConfig,
} from '../models/chart-config';

/**
 * BaseChartRenderer - Core class for rendering charts
 * Provides common functionality for all chart types
 */
export abstract class BaseChartRenderer {
  protected svg: Selection<SVGSVGElement, unknown, HTMLElement, any> | null =
    null;
  protected tooltip: Selection<
    HTMLDivElement,
    unknown,
    HTMLElement,
    any
  > | null = null;
  protected container: HTMLElement;
  protected options: ChartOptions;

  constructor(container: HTMLElement, options: ChartOptions) {
    this.container = container;
    this.options = {
      margin: { top: 40, right: 120, bottom: 40, left: 50 },
      ...options,
    };
  }

  /**
   * Initialize chart container
   */
  protected initChart(): void {
    this.clearChart();

    const d3Container = d3.select(this.container);
    this.svg = d3Container
      .append('svg')
      .attr('width', this.options.width)
      .attr('height', this.options.height);

    this.setupTooltip();
  }

  /**
   * Clear existing chart
   */
  protected clearChart(): void {
    d3.select(this.container).selectAll('*').remove();
  }

  /**
   * Setup tooltip div
   */
  protected setupTooltip(): void {
    if (this.options.tooltip?.enabled) {
      this.tooltip = d3
        .select('body')
        .append('div')
        .attr('class', 'chart-tooltip')
        .style('position', 'absolute')
        .style('pointer-events', 'none')
        .style('z-index', '1000')
        .style('opacity', 0);

      this.applyTooltipStyles();
    }
  }

  /**
   * Apply tooltip styling
   */
  protected applyTooltipStyles(): void {
    if (!this.tooltip || !this.options.tooltip) return;

    const config = this.options.tooltip;
    this.tooltip
      .style('font-family', config.fontFamily)
      .style('font-size', `${config.fontSize}px`)
      .style('color', config.color)
      .style('font-weight', config.bold ? 'bold' : 'normal')
      .style('font-style', config.italic ? 'italic' : 'normal')
      .style('text-decoration', config.underline ? 'underline' : 'none')
      .style('padding', '8px 12px')
      .style('border-radius', '4px')
      .style('box-shadow', '0 2px 8px rgba(0,0,0,0.3)');

    if (config.bgEnabled) {
      this.tooltip.style('background-color', config.bgColor);
    } else {
      this.tooltip.style('background-color', 'transparent');
    }

    if (config.borderEnabled) {
      this.tooltip
        .style('border', `${config.borderWidth}px solid ${config.borderColor}`)
        .style('border-radius', '4px');
    } else {
      this.tooltip.style('border', 'none');
    }
  }

  /**
   * Render title
   */
  protected renderTitle(): void {
    if (!this.svg || !this.options.title) return;

    const titleConfig = this.options.title;
    const titleText = this.svg
      .append('text')
      .attr('x', this.options.width / 2)
      .attr('y', 20)
      .attr('text-anchor', titleConfig.align || 'middle')
      .style('font-family', titleConfig.fontFamily)
      .style('font-size', `${titleConfig.fontSize}px`)
      .style('fill', titleConfig.color)
      .style('font-weight', titleConfig.bold ? 'bold' : 'normal')
      .style('font-style', titleConfig.italic ? 'italic' : 'normal')
      .style('text-decoration', titleConfig.underline ? 'underline' : 'none')
      .text(titleConfig.text);

    if (titleConfig.borderEnabled) {
      const bbox = (titleText.node() as SVGTextElement).getBBox();
      this.svg
        .insert('rect', 'text')
        .attr('x', bbox.x - 4)
        .attr('y', bbox.y - 2)
        .attr('width', bbox.width + 8)
        .attr('height', bbox.height + 4)
        .attr('fill', 'none')
        .attr('stroke', titleConfig.borderColor)
        .attr('stroke-width', titleConfig.borderWidth);
    }
  }

  /**
   * Render subtitle
   */
  protected renderSubtitle(): void {
    if (!this.svg || !this.options.subtitle) return;

    const subtitleConfig = this.options.subtitle;
    const subtitleText = this.svg
      .append('text')
      .attr('x', this.options.width / 2)
      .attr('y', 40)
      .attr('text-anchor', subtitleConfig.align || 'middle')
      .style('font-family', subtitleConfig.fontFamily)
      .style('font-size', `${subtitleConfig.fontSize}px`)
      .style('fill', subtitleConfig.color)
      .style('font-weight', subtitleConfig.bold ? 'bold' : 'normal')
      .style('font-style', subtitleConfig.italic ? 'italic' : 'normal')
      .style('text-decoration', subtitleConfig.underline ? 'underline' : 'none')
      .text(subtitleConfig.text);

    if (subtitleConfig.borderEnabled) {
      const bbox = (subtitleText.node() as SVGTextElement).getBBox();
      this.svg
        .insert('rect', 'text')
        .attr('x', bbox.x - 4)
        .attr('y', bbox.y - 2)
        .attr('width', bbox.width + 8)
        .attr('height', bbox.height + 4)
        .attr('fill', 'none')
        .attr('stroke', subtitleConfig.borderColor)
        .attr('stroke-width', subtitleConfig.borderWidth);
    }
  }

  /**
   * Get color scale
   */
  protected getColorScale(dataLength: number): any {
    if (
      this.options.dataColors?.enabled &&
      this.options.dataColors.colors.length
    ) {
      const colors = this.options.dataColors.colors;
      return d3
        .scaleOrdinal()
        .domain(d3.range(dataLength).map(String))
        .range(colors);
    }
    return d3.scaleOrdinal(d3.schemeCategory10);
  }

  /**
   * Format tooltip value
   */
  protected formatTooltipValue(value: number): string {
    if (!this.options.tooltip) return value.toString();

    const config = this.options.tooltip;
    let formattedValue = value.toFixed(config.decimalPlaces);

    switch (config.displayUnit) {
      case '%':
        return `${formattedValue}%`;
      case '$':
        return `$${formattedValue}`;
      case 'K':
        return `${(value / 1000).toFixed(config.decimalPlaces)}K`;
      case 'M':
        return `${(value / 1000000).toFixed(config.decimalPlaces)}M`;
      default:
        return formattedValue;
    }
  }

  /**
   * Check if element should be highlighted
   */
  protected shouldHighlight(
    value: number,
    index: number,
    allValues: number[]
  ): boolean {
    if (!this.options.highlight?.enabled) return false;

    const config = this.options.highlight;
    switch (config.condition) {
      case 'above':
        return value > config.value;
      case 'below':
        return value < config.value;
      case 'equal':
        return Math.abs(value - config.value) < 0.001;
      case 'top':
        const sortedDesc = [...allValues].sort((a, b) => b - a);
        const topValues = sortedDesc.slice(
          0,
          Math.min(config.count, sortedDesc.length)
        );
        return topValues.includes(value);
      case 'bottom':
        const sortedAsc = [...allValues].sort((a, b) => a - b);
        const bottomValues = sortedAsc.slice(
          0,
          Math.min(config.count, sortedAsc.length)
        );
        return bottomValues.includes(value);
      default:
        return false;
    }
  }

  /**
   * Get highlight styles
   */
  protected getHighlightStyles(): { [key: string]: string } {
    if (!this.options.highlight?.enabled) return {};

    const config = this.options.highlight;
    const alpha = config.opacity / 100;
    const rgbaColor = this.hexToRgba(config.color, alpha);

    let styles: { [key: string]: string } = {
      fill: rgbaColor,
      'fill-opacity': alpha.toString(),
    };

    if (config.borderEnabled) {
      styles['stroke'] = config.borderColor;
      styles['stroke-width'] = config.borderWidth.toString();
    }

    return styles;
  }

  /**
   * Convert hex to rgba
   */
  protected hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  /**
   * Render data labels
   */
  protected renderDataLabels(
    selection: Selection<any, any, any, any>,
    data: any[],
    positioning: (d: any, i: number) => { x: number; y: number },
    formatter: (d: any) => string
  ): void {
    if (!this.options.dataLabels?.enabled) return;

    const config = this.options.dataLabels;
    selection
      .append('text')
      .attr('class', 'data-label')
      .attr('x', (d: any, i: number) => positioning(d, i).x)
      .attr('y', (d: any, i: number) => positioning(d, i).y)
      .attr('text-anchor', 'middle')
      .style('font-family', config.fontFamily)
      .style('font-size', `${config.fontSize}px`)
      .style('fill', config.color)
      .style('font-weight', config.bold ? 'bold' : 'normal')
      .style('font-style', config.italic ? 'italic' : 'normal')
      .style('text-decoration', config.underline ? 'underline' : 'none')
      .text((d: any) => formatter(d));
  }

  /**
   * Render legend
   */
  protected renderLegend(
    legendData: string[],
    colorScale: any,
    position?: { x: number; y: number }
  ): void {
    if (!this.svg || !this.options.legend?.enabled) return;

    const defaultPos = { x: this.options.width - 100, y: 60 };
    const pos = position || defaultPos;

    const legend = this.svg
      .append('g')
      .attr('transform', `translate(${pos.x}, ${pos.y})`);

    const config = this.options.legend;

    legendData.forEach((label, i) => {
      const legendRow = legend
        .append('g')
        .attr('transform', `translate(0, ${i * 20})`);

      legendRow
        .append('rect')
        .attr('width', 12)
        .attr('height', 12)
        .attr('fill', colorScale(i.toString()));

      legendRow
        .append('text')
        .attr('x', 18)
        .attr('y', 10)
        .attr('text-anchor', 'start')
        .style('font-family', config.fontFamily)
        .style('font-size', `${config.fontSize}px`)
        .style('fill', config.color)
        .style('font-weight', config.bold ? 'bold' : 'normal')
        .style('font-style', config.italic ? 'italic' : 'normal')
        .style('text-decoration', config.underline ? 'underline' : 'none')
        .text(label);

      if (config.borderEnabled) {
        const bbox = (legendRow.node() as SVGGElement).getBBox();
        legendRow
          .insert('rect', 'text')
          .attr('x', bbox.x - 2)
          .attr('y', bbox.y - 2)
          .attr('width', bbox.width + 4)
          .attr('height', bbox.height + 4)
          .attr('fill', 'none')
          .attr('stroke', config.borderColor)
          .attr('stroke-width', config.borderWidth);
      }
    });
  }

  /**
   * Get plot area multiplier
   */
  protected getPlotAreaMultiplier(): number {
    if (!this.options.plotArea?.enabled) return 1;
    return this.options.plotArea.percent / 100;
  }

  /**
   * Cleanup on destroy
   */
  public destroy(): void {
    if (this.tooltip) {
      this.tooltip.remove();
    }
    this.clearChart();
  }

  /**
   * Abstract render method - must be implemented by subclasses
   */
  abstract render(data: any[]): void;
}
