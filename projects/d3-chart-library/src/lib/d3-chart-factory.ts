import { BaseChartRenderer } from './core/base-chart';
import { PieChart, DonutChart } from './chart-families/pie-chart.family';
import {
  ColumnChart,
  BarChart,
  AreaChart,
} from './chart-families/cartesian-chart.family';
import {
  TreemapChart,
  SunburstChart,
} from './chart-families/hierarchical-chart.family';
import {
  FunnelChart,
  WaterfallChart,
  ParetoChart,
} from './chart-families/progressive-chart.family';
import {
  HistogramChart,
  ScatterPlotChart,
  BubbleChart,
} from './chart-families/statistical-chart.family';
import { SolidGaugeChart } from './chart-families/gauge-chart.family';
import { SankeyChart } from './chart-families/flow-chart.family';
import { WordCloudChart } from './chart-families/text-chart.family';
import { BoxPlotChart } from './chart-families/distribution-chart.family';
import { CombinationChart } from './chart-families/combo-chart.family';
import { StackedColumnChart } from './chart-families/stacked-chart.family';
import { ChartOptions } from './models/chart-config';

export type ChartType =
  | 'pie'
  | 'donut'
  | 'column'
  | 'bar'
  | 'area'
  | 'treemap'
  | 'sunburst'
  | 'funnel'
  | 'waterfall'
  | 'pareto'
  | 'histogram'
  | 'scatter'
  | 'bubble'
  | 'solidgauge'
  | 'sankey'
  | 'boxplot'
  | 'wordcloud'
  | 'combination'
  | 'stacked-column';

/**
 * D3 Chart Factory - Central point for creating and rendering charts
 *
 * Usage:
 * const factory = new D3ChartFactory(container, options);
 * factory.render(chartType, data);
 */
export class D3ChartFactory {
  private currentChart: BaseChartRenderer | null = null;
  private container: HTMLElement;
  private options: ChartOptions;

  constructor(container: HTMLElement, options: ChartOptions) {
    this.container = container;
    this.options = options;
  }

  /**
   * Create and render a chart
   */
  public render(chartType: ChartType, data: any[]): void {
    // Cleanup previous chart
    if (this.currentChart) {
      this.currentChart.destroy();
    }

    const chart = this.createChart(chartType);
    if (chart) {
      chart.render(data);
      this.currentChart = chart;
    }
  }

  /**
   * Factory method to create appropriate chart based on type
   */
  private createChart(chartType: ChartType): BaseChartRenderer | null {
    switch (chartType) {
      case 'pie':
        return new PieChart(this.container, this.options);
      case 'donut':
        return new DonutChart(this.container, this.options);
      case 'column':
        return new ColumnChart(this.container, this.options);
      case 'bar':
        return new BarChart(this.container, this.options);
      case 'area':
        return new AreaChart(this.container, this.options);
      case 'treemap':
        return new TreemapChart(this.container, this.options);
      case 'sunburst':
        return new SunburstChart(this.container, this.options);
      case 'funnel':
        return new FunnelChart(this.container, this.options);
      case 'waterfall':
        return new WaterfallChart(this.container, this.options);
      case 'pareto':
        return new ParetoChart(this.container, this.options);
      case 'histogram':
        return new HistogramChart(this.container, this.options);
      case 'scatter':
        return new ScatterPlotChart(this.container, this.options);
      case 'bubble':
        return new BubbleChart(this.container, this.options);
      case 'solidgauge':
        return new SolidGaugeChart(this.container, this.options);
      case 'sankey':
        return new SankeyChart(this.container, this.options);
      case 'boxplot':
        return new BoxPlotChart(this.container, this.options);
      case 'wordcloud':
        return new WordCloudChart(this.container, this.options);
      case 'combination':
        return new CombinationChart(this.container, this.options);
      case 'stacked-column':
        return new StackedColumnChart(this.container, this.options);
      default:
        console.warn(`Unknown chart type: ${chartType}`);
        return null;
    }
  }

  /**
   * Update chart options
   */
  public updateOptions(options: Partial<ChartOptions>): void {
    this.options = { ...this.options, ...options };
  }

  /**
   * Cleanup and destroy current chart
   */
  public destroy(): void {
    if (this.currentChart) {
      this.currentChart.destroy();
      this.currentChart = null;
    }
  }
}

/**
 * Get list of available chart types
 */
export function getAvailableCharts(): ChartType[] {
  return [
    'pie',
    'donut',
    'column',
    'bar',
    'area',
    'treemap',
    'sunburst',
    'funnel',
    'waterfall',
    'pareto',
    'histogram',
    'scatter',
    'bubble',
    'solidgauge',
    'sankey',
    'boxplot',
    'wordcloud',
    'combination',
    'stacked-column',
  ];
}

/**
 * Get chart families
 */
export const ChartFamilies = {
  ANGULAR_CHARTS: ['pie', 'donut'] as ChartType[],
  CARTESIAN_CHARTS: ['column', 'bar', 'area'] as ChartType[],
  HIERARCHICAL_CHARTS: ['treemap', 'sunburst'] as ChartType[],
  PROGRESSIVE_CHARTS: ['funnel', 'waterfall', 'pareto'] as ChartType[],
  STATISTICAL_CHARTS: [
    'histogram',
    'scatter',
    'bubble',
    'boxplot',
  ] as ChartType[],
  SPECIALIZED_CHARTS: ['solidgauge', 'sankey', 'wordcloud'] as ChartType[],
  COMPOSITE_CHARTS: ['combination', 'stacked-column'] as ChartType[],
};
