import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import * as d3 from 'd3';
import {
  sankey as d3sankey,
  sankeyLinkHorizontal,
  SankeyNode,
  SankeyLink,
} from 'd3-sankey';
import cloud from 'd3-cloud';
import { Selection } from 'd3-selection';
import { ScaleOrdinal } from 'd3-scale';
import { D3ChartFactory, ChartOptions } from 'd3-chart-library';
import { Subscription } from 'rxjs';
import { ChartService } from '../../service/chart.service';

import { TitleConfig } from 'src/app/models/title-config';
import { SubtitleConfig } from 'src/app/models/subtitle-config';

@Component({
  selector: 'app-work-area',
  template: `<div #chart class="chart-container"></div>`,
  styleUrls: ['./work-area.component.scss'],
})
export class WorkAreaComponent implements OnInit, OnDestroy {
  @ViewChild('chart', { static: true }) chartContainer!: ElementRef;

  private tooltip: Selection<HTMLDivElement, unknown, HTMLElement, any> | null =
    null;
  private tooltipEnabled = false;

  private tooltipSub!: Subscription;
  private bgColorSub!: Subscription;
  private bgColorEnabledSub!: Subscription;
  private plotAreaSub!: Subscription;
  private plotAreaEnabledSub!: Subscription;
  private sub!: Subscription;
  private titleSub!: Subscription;
  private titleEnabledSub!: Subscription;
  private subtitleSub!: Subscription;
  private subtitleEnabledSub!: Subscription;
  private legendEnabledSub!: Subscription;
  private dataLabelsSub!: Subscription;
  private dataColorsSub!: Subscription;
  private dataColorsEnabledSub!: Subscription;
  private legendConfig: any = null;
  private legendConfigSub!: Subscription;
  private chartType: string | null = null;
  private tooltipConfig: any = null;
  private tooltipConfigSub!: Subscription;
  private chartTitle: TitleConfig | null = null;
  private chartsubTitle: SubtitleConfig | null = null;
  private backgroundConfig: any = null;
  private backgroundConfigSub!: Subscription;
  private highlightConfig: any = null;
  private highlightConfigSub!: Subscription;
  private chartFactory: D3ChartFactory | null = null;

  private plotArea = 100;
  private plotAreaEnabled = false;
  private titleEnabled = false;
  private subTitleEnabled = false;
  private dataLabelsConfig: any = null;
  private legendEnabled = true;
  private bgColor = '#ffffff';
  private bgColorEnabled = false;
  private dataColors: string[] = [];
  private dataColorsEnabled = false;

  constructor(private chartService: ChartService) {}

  ngOnInit(): void {
    this.sub = this.chartService.chartType$.subscribe((type) => {
      this.chartType = type;
      if (type) this.renderChart(type);
    });

    this.tooltipConfigSub = this.chartService.tooltipConfig$.subscribe(
      (config) => {
        this.tooltipConfig = config;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.legendEnabledSub = this.chartService.legendEnabled$.subscribe(
      (enabled) => {
        this.legendEnabled = enabled;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.titleSub = this.chartService.chartTitle$.subscribe((title) => {
      this.chartTitle = title;
      if (this.chartType) this.renderChart(this.chartType);
    });

    this.titleEnabledSub = this.chartService.titleEnabled$.subscribe(
      (enabled) => {
        this.titleEnabled = enabled;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.subtitleSub = this.chartService.chartSubtitle$.subscribe(
      (subtitle) => {
        this.chartsubTitle = subtitle;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.subtitleEnabledSub = this.chartService.subtitleEnabled$.subscribe(
      (enabled) => {
        this.subTitleEnabled = enabled;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.dataLabelsSub = this.chartService.dataLabelsConfig$.subscribe(
      (config) => {
        this.dataLabelsConfig = config;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.bgColorSub = this.chartService.bgColor$.subscribe((color) => {
      this.bgColor = color;
      this.applyBackground();
    });

    this.bgColorEnabledSub = this.chartService.bgColorEnabled$.subscribe(
      (enabled) => {
        this.bgColorEnabled = enabled;
        this.applyBackground();
      }
    );

    this.plotAreaSub = this.chartService.plotArea$.subscribe((percent) => {
      this.plotArea = percent;
      if (this.chartType) this.renderChart(this.chartType);
    });

    this.plotAreaEnabledSub = this.chartService.plotAreaEnabled$.subscribe(
      (enabled) => {
        this.plotAreaEnabled = enabled;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.dataColorsSub = this.chartService.dataColors$.subscribe((colors) => {
      this.dataColors = colors;
      if (this.chartType) this.renderChart(this.chartType);
    });

    this.dataColorsEnabledSub = this.chartService.dataColorsEnabled$.subscribe(
      (enabled) => {
        this.dataColorsEnabled = enabled;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );

    this.legendConfigSub = this.chartService.legendConfig$.subscribe(
      (config) => {
        this.legendConfig = config;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );
    this.backgroundConfigSub = this.chartService.backgroundConfig$.subscribe(
      (config) => {
        this.backgroundConfig = config;
        this.applyBackground();
      }
    );

    this.highlightConfigSub = this.chartService.highlightConfig$.subscribe(
      (config) => {
        this.highlightConfig = config;
        if (this.chartType) this.renderChart(this.chartType);
      }
    );
  }

  ngOnDestroy(): void {
    if (this.tooltip) {
      this.tooltip.remove();
    }
    this.sub?.unsubscribe();
    this.titleSub?.unsubscribe();
    this.titleEnabledSub?.unsubscribe();
    this.subtitleSub?.unsubscribe();
    this.subtitleEnabledSub?.unsubscribe();
    this.dataLabelsSub?.unsubscribe();
    this.legendEnabledSub?.unsubscribe();
    this.tooltipConfigSub?.unsubscribe();
    this.bgColorEnabledSub?.unsubscribe();
    this.bgColorSub?.unsubscribe();
    this.plotAreaSub?.unsubscribe();
    this.plotAreaEnabledSub?.unsubscribe();
    this.dataColorsSub?.unsubscribe();
    this.dataColorsEnabledSub?.unsubscribe();
    this.legendConfigSub?.unsubscribe();
    this.backgroundConfigSub?.unsubscribe();
    this.highlightConfigSub?.unsubscribe();
  }

  private clearChart() {
    d3.select(this.chartContainer.nativeElement).selectAll('*').remove();
  }

  private getPlotAreaMultiplier(): number {
    return this.plotAreaEnabled ? this.plotArea / 100 : 1;
  }

  private renderChart(type: string) {
    // Use the centralized D3ChartFactory to render charts and keep this component thin.
    // Build chart options from the current component state / ChartService settings.
    const options: ChartOptions = this.buildChartOptions();

    // Initialize factory if not present or if container changed
    if (!this.chartFactory) {
      this.chartFactory = new D3ChartFactory(
        this.chartContainer.nativeElement,
        options
      );
    } else {
      this.chartFactory.updateOptions(options);
    }

    // Provide sample data for demo charts (the library expects data passed in)
    const data = this.getSampleDataForType(type);

    // Render via factory
    try {
      this.chartFactory.render(type as any, data);
    } catch (err) {
      console.error('Chart render failed', err);
      // fallback: clear container
      this.clearChart();
    }
  }

  private buildChartOptions(): ChartOptions {
    const baseWidth = 800;
    const baseHeight = 400;
    return {
      width: baseWidth,
      height: baseHeight,
      title:
        this.titleEnabled && this.chartTitle
          ? {
              text: this.chartTitle.text,
              fontSize: this.chartTitle.fontSize,
              fontFamily: this.chartTitle.fontFamily,
              color: this.chartTitle.color,
              align: this.chartTitle.align as any,
              bold: this.chartTitle.bold,
              italic: this.chartTitle.italic,
              underline: this.chartTitle.underline,
              borderEnabled: this.chartTitle.borderEnabled,
              borderColor: this.chartTitle.borderColor,
              borderWidth: this.chartTitle.borderWidth,
            }
          : undefined,
      subtitle:
        this.subTitleEnabled && this.chartsubTitle
          ? {
              text: this.chartsubTitle.text,
              fontSize: this.chartsubTitle.fontSize,
              fontFamily: this.chartsubTitle.fontFamily,
              color: this.chartsubTitle.color,
              align: this.chartsubTitle.align as any,
              bold: this.chartsubTitle.bold,
              italic: this.chartsubTitle.italic,
              underline: this.chartsubTitle.underline,
              borderEnabled: this.chartsubTitle.borderEnabled,
              borderColor: this.chartsubTitle.borderColor,
              borderWidth: this.chartsubTitle.borderWidth,
            }
          : undefined,
      tooltip: this.tooltipConfig,
      legend: this.legendConfig,
      dataLabels: this.dataLabelsConfig,
      highlight: this.highlightConfig,
      plotArea: { enabled: this.plotAreaEnabled, percent: this.plotArea },
      dataColors: { enabled: this.dataColorsEnabled, colors: this.dataColors },
    } as ChartOptions;
  }

  private getSampleDataForType(type: string): any[] | any {
    // Provide small sample datasets similar to previous implementations
    switch (type) {
      case 'pie':
      case 'donut':
        return [
          { label: 'A', value: 10 },
          { label: 'B', value: 30 },
          { label: 'C', value: 40 },
          { label: 'D', value: 20 },
        ];
      case 'column':
      case 'bar':
        return [
          { label: 'Cat 1', value: 30 },
          { label: 'Cat 2', value: 80 },
          { label: 'Cat 3', value: 45 },
          { label: 'Cat 4', value: 60 },
        ];
      case 'area':
        return [
          { x: 0, y: 30 },
          { x: 1, y: 80 },
          { x: 2, y: 45 },
          { x: 3, y: 60 },
        ];
      case 'treemap':
        return [
          { name: 'A', value: 100 },
          { name: 'B', value: 60 },
          { name: 'C', value: 40 },
        ];
      case 'sunburst':
        return {
          name: 'root',
          children: [
            { name: 'A', value: 10 },
            { name: 'B', value: 20 },
            {
              name: 'C',
              children: [
                { name: 'C1', value: 15 },
                { name: 'C2', value: 5 },
              ],
            },
          ],
        };
      case 'funnel':
        return [
          { label: 'Stage 1', value: 100 },
          { label: 'Stage 2', value: 80 },
          { label: 'Stage 3', value: 60 },
        ];
      case 'histogram':
        return [12, 20, 21, 25, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50];
      case 'pareto':
        return [
          { label: 'A', value: 40 },
          { label: 'B', value: 20 },
          { label: 'C', value: 15 },
          { label: 'D', value: 10 },
        ];
      case 'waterfall':
        return [
          { label: 'Start', value: 100 },
          { label: 'Revenue', value: 50 },
          { label: 'Cost', value: -30 },
        ];
      case 'scatterplot':
      case 'scatter':
        return [
          { x: 10, y: 20 },
          { x: 15, y: 35 },
          { x: 20, y: 25 },
        ];
      case 'bubble':
        return [
          { x: 10, y: 20, size: 30 },
          { x: 15, y: 35, size: 50 },
          { x: 20, y: 25, size: 20 },
        ];
      case 'solidgauge':
        return [{ value: 75 }];
      case 'sankey':
        return {
          nodes: [
            { name: 'Node A' },
            { name: 'Node B' },
            { name: 'Node C' },
            { name: 'Node D' },
          ],
          links: [
            { source: 0, target: 2, value: 10 },
            { source: 1, target: 2, value: 20 },
            { source: 1, target: 3, value: 15 },
            { source: 0, target: 3, value: 5 },
          ],
        };
      case 'boxplot':
        return [
          { group: 'A', values: [10, 20, 30, 40, 50, 60, 70] },
          { group: 'B', values: [15, 25, 35, 45, 55, 65, 75] },
        ];
      case 'wordcloud':
        return [
          { text: 'D3', value: 100 },
          { text: 'JavaScript', value: 80 },
          { text: 'Chart', value: 60 },
          { text: 'Visualization', value: 40 },
          { text: 'WordCloud', value: 20 },
          { text: 'SVG', value: 50 },
          { text: 'HTML', value: 30 },
          { text: 'CSS', value: 25 },
        ];
      case 'combination':
        return {
          categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          columnData: [30, 50, 70, 40, 60],
          lineData: [25, 55, 65, 35, 75],
        };
      case 'stacked-column':
        return {
          categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          series: [
            { name: 'Series A', values: [30, 50, 70, 40, 60] },
            { name: 'Series B', values: [20, 30, 40, 20, 30] },
            { name: 'Series C', values: [10, 20, 15, 25, 10] },
          ],
        };
      default:
        return [
          { label: 'A', value: 10 },
          { label: 'B', value: 20 },
        ];
    }
  }

  private applyTooltipStyles() {
    if (!this.tooltip || !this.tooltipConfig) return;

    this.tooltip
      .style('font-family', this.tooltipConfig.fontFamily)
      .style('font-size', `${this.tooltipConfig.fontSize}px`)
      .style('color', this.tooltipConfig.color)
      .style('font-weight', this.tooltipConfig.bold ? 'bold' : 'normal')
      .style('font-style', this.tooltipConfig.italic ? 'italic' : 'normal')
      .style(
        'text-decoration',
        this.tooltipConfig.underline ? 'underline' : 'none'
      )
      .style('padding', '8px 12px')
      .style('border-radius', '4px')
      .style('box-shadow', '0 2px 8px rgba(0,0,0,0.3)');

    // Apply background
    if (this.tooltipConfig.bgEnabled) {
      this.tooltip.style('background-color', this.tooltipConfig.bgColor);
    } else {
      this.tooltip.style('background-color', 'transparent');
    }

    // Apply border
    if (this.tooltipConfig.borderEnabled) {
      this.tooltip
        .style(
          'border',
          `${this.tooltipConfig.borderWidth}px solid ${this.tooltipConfig.borderColor}`
        )
        .style('border-radius', '4px');
    } else {
      this.tooltip.style('border', 'none');
    }
  }

  private renderPieChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [10, 20, 30, 40];
    const labels = ['A', 'B', 'C', 'D'];
    const baseRadius = Math.min(width, height) / 2 - 30;
    const radius = baseRadius * plotMultiplier;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2 + 20})`);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: string | number) => this.dataColors[+i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    const pie = d3.pie().value((d: any) => d);
    const arcs = pie(data);
    const arcGenerator = d3.arc().innerRadius(0).outerRadius(radius);

    const paths = g
      .selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('d', arcGenerator as any)
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Apply colors and highlighting
    paths.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d.data,
        i,
        data,
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        // Apply highlight styling
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) => {
          element.style(key, highlightStyles[key]);
        });

        // Add animation if enabled
        if (this.highlightConfig.animationEnabled) {
          element
            .transition()
            .duration(800)
            .ease(d3.easeBounce)
            .attr('transform', 'scale(1.1)')
            .transition()
            .duration(400)
            .attr('transform', 'scale(1.0)');
        }

        // Add pulsing effect for highlighted elements
        if (this.highlightConfig.animationEnabled) {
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
        // Apply normal color
        element.attr('fill', color(i.toString()));
      }
    });

    // Enhanced tooltip interactions
    if (this.tooltipConfig?.enabled && this.tooltip) {
      paths
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.data,
            this.tooltipConfig
          );
          const percentage = ((d.data / d3.sum(data)) * 100).toFixed(
            this.tooltipConfig.decimalPlaces
          );
          const isHighlighted = this.chartService.shouldHighlight(
            d.data,
            arcs.indexOf(d),
            data,
            this.highlightConfig
          );

          let tooltipContent = `
            <div><strong>Label:</strong> ${labels[arcs.indexOf(d)]}</div>
            <div><strong>Value:</strong> ${formattedValue}</div>
            <div><strong>Percentage:</strong> ${percentage}%</div>
          `;

          if (isHighlighted && this.highlightConfig?.enabled) {
            tooltipContent += `<div style="color: ${this.highlightConfig.color}; font-weight: bold;">⚡ Highlighted</div>`;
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

    if (this.dataLabelsConfig?.enabled) {
      g.selectAll('text.data-label')
        .data(arcs)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('transform', (d: any) => `translate(${arcGenerator.centroid(d)})`)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d: any) => d.data);
    }

    if (this.legendEnabled) {
      const legendX = plotMultiplier > 1 ? width - 80 : width - 100;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, 60)`);

      labels.forEach((label, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i.toString()));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(label);

        if (this.legendConfig?.borderEnabled) {
          const bbox = (legendRow.node() as SVGGElement).getBBox();
          legendRow
            .insert('rect', 'text')
            .attr('x', bbox.x - 2)
            .attr('y', bbox.y - 2)
            .attr('width', bbox.width + 4)
            .attr('height', bbox.height + 4)
            .attr('fill', 'none')
            .attr('stroke', this.legendConfig.borderColor)
            .attr('stroke-width', this.legendConfig.borderWidth);
        }
      });
    }
  }

  private renderColumnChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [30, 80, 45, 60, 20, 90, 50];
    const labels = [
      'Cat 1',
      'Cat 2',
      'Cat 3',
      'Cat 4',
      'Cat 5',
      'Cat 6',
      'Cat 7',
    ];

    const baseMargin = { top: 40, right: 120, bottom: 40, left: 50 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX =
      margin.left + (width - margin.left - margin.right - plotWidth) / 2;
    const plotY =
      margin.top + (height - margin.top - margin.bottom - plotHeight) / 2;

    const x = d3
      .scaleBand()
      .domain(data.map((_, i) => i.toString()))
      .range([0, plotWidth])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data) as number])
      .nice()
      .range([plotHeight, 0]);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: string | number) => this.dataColors[+i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    const bars = plotGroup
      .append('g')
      .selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('x', (_, i) => x(i.toString())!)
      .attr('y', (d: number) => y(d))
      .attr('height', (d: number) => y(0) - y(d))
      .attr('width', x.bandwidth())
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Apply colors and highlighting to bars
    bars.each((d: number, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d,
        i,
        data,
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        // Apply highlight styling
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) => {
          element.style(key, highlightStyles[key]);
        });

        // Add glow effect for highlighted bars
        if (this.highlightConfig.animationEnabled) {
          const filter = svg
            .append('defs')
            .append('filter')
            .attr('id', `glow-${i}`)
            .attr('x', '-50%')
            .attr('y', '-50%')
            .attr('width', '200%')
            .attr('height', '200%');

          filter
            .append('feGaussianBlur')
            .attr('stdDeviation', '4')
            .attr('result', 'coloredBlur');

          const feMerge = filter.append('feMerge');
          feMerge.append('feMergeNode').attr('in', 'coloredBlur');
          feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

          element.style('filter', `url(#glow-${i})`);

          // Add subtle animation
          const animate = () => {
            element
              .transition()
              .duration(2000)
              .ease(d3.easeSinInOut)
              .style('opacity', 0.8)
              .transition()
              .duration(2000)
              .ease(d3.easeSinInOut)
              .style('opacity', 1.0)
              .on('end', animate);
          };
          animate();
        }
      } else {
        // Apply normal color
        element.attr('fill', color(i.toString()));
      }
    });

    // Enhanced tooltip interactions for column chart
    if (this.tooltipConfig?.enabled && this.tooltip) {
      bars
        .on('mouseover', (event: MouseEvent, d: number) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d,
            this.tooltipConfig
          );
          const index = data.indexOf(d);
          const maxValue = d3.max(data) as number;
          const percentage = ((d / maxValue) * 100).toFixed(
            this.tooltipConfig.decimalPlaces
          );
          const isHighlighted = this.chartService.shouldHighlight(
            d,
            index,
            data,
            this.highlightConfig
          );

          let tooltipContent = `
            <div><strong>Category:</strong> ${labels[index]}</div>
            <div><strong>Value:</strong> ${formattedValue}</div>
            <div><strong>% of Max:</strong> ${percentage}%</div>
          `;

          if (isHighlighted && this.highlightConfig?.enabled) {
            tooltipContent += `<div style="color: ${this.highlightConfig.color}; font-weight: bold;">⚡ Highlighted</div>`;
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

    // Add axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .attr('color', 'red')
      .call(d3.axisBottom(x).tickFormat((d) => labels[+d]));
    /* 
      svg.append("g")
  .attr("class", "axisRed")
  .call(d3.axisLeft(y)); */

    plotGroup.append('g').call(d3.axisLeft(y));
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .append('g')
        .selectAll('text.data-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (_, i) => x(i.toString())! + x.bandwidth() / 2)
        .attr('y', (d: number) => y(d) - 5)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d: number) => d);
    }

    if (this.legendEnabled) {
      const legendX =
        plotMultiplier > 1 ? width - 100 : width - margin.right + 50;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, ${margin.top})`);

      labels.forEach((label, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i.toString()));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(label);

        if (this.legendConfig?.borderEnabled) {
          const bbox = (legendRow.node() as SVGGElement).getBBox();
          legendRow
            .insert('rect', 'text')
            .attr('x', bbox.x - 2)
            .attr('y', bbox.y - 2)
            .attr('width', bbox.width + 4)
            .attr('height', bbox.height + 4)
            .attr('fill', 'none')
            .attr('stroke', this.legendConfig.borderColor)
            .attr('stroke-width', this.legendConfig.borderWidth);
        }
      });
    }
  }

  private renderBarChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [30, 80, 45, 60, 20, 90, 50];
    const labels = [
      'Cat 1',
      'Cat 2',
      'Cat 3',
      'Cat 4',
      'Cat 5',
      'Cat 6',
      'Cat 7',
    ];

    const baseMargin = { top: 40, right: 120, bottom: 40, left: 80 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX =
      margin.left + (width - margin.left - margin.right - plotWidth) / 2;
    const plotY =
      margin.top + (height - margin.top - margin.bottom - plotHeight) / 2;

    // x = value axis (linear), y = category axis (band)
    const x = d3
      .scaleLinear()
      .domain([0, d3.max(data) as number])
      .nice()
      .range([0, plotWidth]);

    const y = d3
      .scaleBand()
      .domain(data.map((_, i) => i.toString()))
      .range([0, plotHeight])
      .padding(0.2);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: string | number) => this.dataColors[+i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    const bars = plotGroup
      .append('g')
      .selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('y', (_, i) => y(i.toString())!)
      .attr('x', 0)
      .attr('height', y.bandwidth())
      .attr('width', (d: number) => x(d))
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Apply colors / highlight
    bars.each((d: number, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d,
        i,
        data,
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) =>
          element.style(key, highlightStyles[key])
        );

        if (this.highlightConfig.animationEnabled) {
          element
            .transition()
            .duration(1000)
            .ease(d3.easeBounce)
            .attr('width', x(d) * 1.05)
            .transition()
            .duration(500)
            .attr('width', x(d));
        }
      } else {
        element.attr('fill', color(i.toString()));
      }
    });

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      bars
        .on('mouseover', (event: MouseEvent, d: number) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d,
            this.tooltipConfig
          );
          const index = data.indexOf(d);
          const maxValue = d3.max(data) as number;
          const percentage = ((d / maxValue) * 100).toFixed(
            this.tooltipConfig.decimalPlaces
          );

          let tooltipContent = `
          <div><strong>Category:</strong> ${labels[index]}</div>
          <div><strong>Value:</strong> ${formattedValue}</div>
          <div><strong>% of Max:</strong> ${percentage}%</div>
        `;
          this.tooltip!.style('opacity', 1).html(tooltipContent);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', event.pageX + 15 + 'px').style(
            'top',
            event.pageY - 10 + 'px'
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y).tickFormat((d) => labels[+d]));

    // Data labels
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .append('g')
        .selectAll('text.data-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (d: number) => x(d) + 5)
        .attr('y', (_, i) => y(i.toString())! + y.bandwidth() / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', 'start')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d: number) => d);
    }

    // Legend
    if (this.legendEnabled) {
      const legendX =
        plotMultiplier > 1 ? width - 100 : width - margin.right + 50;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, ${margin.top})`);

      labels.forEach((label, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i.toString()));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(label);
      });
    }
  }

  private renderDonutChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [10, 30, 40, 20];
    const labels = ['A', 'B', 'C', 'D'];
    const baseRadius = Math.min(width, height) / 2 - 30;
    const radius = baseRadius * plotMultiplier;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2 + 20})`);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    const pie = d3.pie().value((d: any) => d);
    const arcs = pie(data);

    // ✅ Donut: add inner radius
    const arcGenerator = d3
      .arc()
      .innerRadius(radius * 0.5) // Half of radius -> donut thickness
      .outerRadius(radius);

    const paths = g
      .selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('d', arcGenerator as any)
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Apply colors + highlighting
    paths.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d.data,
        i,
        data,
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) => {
          element.style(key, highlightStyles[key]);
        });

        if (this.highlightConfig.animationEnabled) {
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
        element.attr('fill', color(i));
      }
    });

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      paths
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.data,
            this.tooltipConfig
          );
          const percentage = ((d.data / d3.sum(data)) * 100).toFixed(
            this.tooltipConfig.decimalPlaces
          );
          const isHighlighted = this.chartService.shouldHighlight(
            d.data,
            arcs.indexOf(d),
            data,
            this.highlightConfig
          );

          let tooltipContent = `
          <div><strong>Label:</strong> ${labels[arcs.indexOf(d)]}</div>
          <div><strong>Value:</strong> ${formattedValue}</div>
          <div><strong>Percentage:</strong> ${percentage}%</div>
        `;

          if (isHighlighted && this.highlightConfig?.enabled) {
            tooltipContent += `<div style="color: ${this.highlightConfig.color}; font-weight: bold;">⚡ Highlighted</div>`;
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

    // Labels
    if (this.dataLabelsConfig?.enabled) {
      g.selectAll('text.data-label')
        .data(arcs)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('transform', (d: any) => `translate(${arcGenerator.centroid(d)})`)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d: any) => d.data);
    }

    // Legend
    if (this.legendEnabled) {
      const legendX = plotMultiplier > 1 ? width - 80 : width - 100;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, 60)`);

      labels.forEach((label, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(label);

        if (this.legendConfig?.borderEnabled) {
          const bbox = (legendRow.node() as SVGGElement).getBBox();
          legendRow
            .insert('rect', 'text')
            .attr('x', bbox.x - 2)
            .attr('y', bbox.y - 2)
            .attr('width', bbox.width + 4)
            .attr('height', bbox.height + 4)
            .attr('fill', 'none')
            .attr('stroke', this.legendConfig.borderColor)
            .attr('stroke-width', this.legendConfig.borderWidth);
        }
      });
    }
  }

  private renderSunburstChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // Example hierarchical data (can come from service)
    const data = {
      name: 'root',
      children: [
        { name: 'A', value: 10 },
        { name: 'B', value: 20 },
        {
          name: 'C',
          children: [
            { name: 'C1', value: 15 },
            { name: 'C2', value: 5 },
          ],
        },
        { name: 'D', value: 30 },
      ],
    };

    const radius = (Math.min(width, height) / 2 - 30) * plotMultiplier;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: string | number) => this.dataColors[+i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // Build partition layout
    const root = d3
      .hierarchy(data)
      .sum((d: any) => d.value)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const partition = d3.partition().size([2 * Math.PI, radius]);

    partition(root);

    // Arc generator for sunburst
    const arcGenerator = d3
      .arc()
      .startAngle((d: any) => d.x0)
      .endAngle((d: any) => d.x1)
      .innerRadius((d: any) => d.y0)
      .outerRadius((d: any) => d.y1);
    // Draw paths
    const paths = g
      .selectAll('path')
      .data(root.descendants().filter((d) => d.depth))
      .enter()
      .append('path')
      .attr('d', arcGenerator as any)
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default')
      .attr('fill', (d: any, i: number) => color(i.toString()));

    // Apply highlight (similar to pie/donut)
    paths.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d.data.value,
        i,
        root.descendants(),
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) => {
          element.style(key, highlightStyles[key]);
        });

        if (this.highlightConfig.animationEnabled) {
          element
            .transition()
            .duration(800)
            .ease(d3.easeBounce)
            .attr('transform', 'scale(1.05)')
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
      }
    });

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      paths
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.data.value,
            this.tooltipConfig
          );
          const percentage = ((d.value / root.value) * 100).toFixed(
            this.tooltipConfig.decimalPlaces
          );

          let tooltipContent = `
          <div><strong>Label:</strong> ${d.data.name}</div>
          <div><strong>Value:</strong> ${formattedValue}</div>
          <div><strong>Percentage:</strong> ${percentage}%</div>
        `;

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

    // Labels (place on arcs)
    if (this.dataLabelsConfig?.enabled) {
      g.selectAll('text.data-label')
        .data(root.descendants().filter((d) => d.depth))
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('transform', (d: any) => {
          const x = (((d.x0 + d.x1) / 2) * 180) / Math.PI;
          const y = (d.y0 + d.y1) / 2;
          return `rotate(${x - 90}) translate(${y},0) rotate(${
            x < 180 ? 0 : 180
          })`;
        })
        .attr('dy', '0.35em')
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d: any) => d.data.name);
    }

    // Legend (only top-level categories)
    if (this.legendEnabled) {
      const legendX = plotMultiplier > 1 ? width - 80 : width - 100;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, 60)`);

      root.children?.forEach((child, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i.toString()));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(child.data.name);
      });
    }
  }

  private renderTreemapChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [
      { name: 'A', value: 100 },
      { name: 'B', value: 60 },
      { name: 'C', value: 40 },
      { name: 'D', value: 30 },
      { name: 'E', value: 20 },
    ];

    const root = d3.hierarchy({ children: data }).sum((d: any) => d.value);

    const treemapLayout = d3
      .treemap()
      .size([width * plotMultiplier, height * plotMultiplier])
      .padding(2);

    treemapLayout(root);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    const nodes = svg
      .append('g')
      .attr(
        'transform',
        `translate(${(width - width * plotMultiplier) / 2}, ${
          (height - height * plotMultiplier) / 2
        })`
      )
      .selectAll('g')
      .data(root.leaves())
      .enter()
      .append('g')
      .attr('transform', (d: any) => `translate(${d.x0},${d.y0})`);

    const rects = nodes
      .append('rect')
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('height', (d: any) => d.y1 - d.y0)
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Apply colors + highlight
    rects.each((d: any, i: number, nodesArr: any[]) => {
      const element = d3.select(nodesArr[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d.data.value,
        i,
        data.map((dd) => dd.value),
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) =>
          element.style(key, highlightStyles[key])
        );

        if (this.highlightConfig.animationEnabled) {
          const pulse = () => {
            element
              .transition()
              .duration(1500)
              .style('opacity', 0.6)
              .transition()
              .duration(1500)
              .style('opacity', 1.0)
              .on('end', pulse);
          };
          pulse();
        }
      } else {
        element.attr('fill', color(i));
      }
    });

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      rects
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.data.value,
            this.tooltipConfig
          );
          const percentage = (
            (d.data.value / d3.sum(data, (d) => d.value)) *
            100
          ).toFixed(this.tooltipConfig.decimalPlaces);

          let tooltipContent = `
          <div><strong>Label:</strong> ${d.data.name}</div>
          <div><strong>Value:</strong> ${formattedValue}</div>
          <div><strong>Percentage:</strong> ${percentage}%</div>
        `;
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

    // Labels inside tiles
    if (this.dataLabelsConfig?.enabled) {
      nodes
        .append('text')
        .attr('x', (d: any) => (d.x1 - d.x0) / 2)
        .attr('y', (d: any) => (d.y1 - d.y0) / 2)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d: any) => d.data.value);
    }

    // Legend
    if (this.legendEnabled) {
      const legendX = plotMultiplier > 1 ? width - 80 : width - 100;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, 60)`);

      data.forEach((d, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(d.name);

        if (this.legendConfig?.borderEnabled) {
          const bbox = (legendRow.node() as SVGGElement).getBBox();
          legendRow
            .insert('rect', 'text')
            .attr('x', bbox.x - 2)
            .attr('y', bbox.y - 2)
            .attr('width', bbox.width + 4)
            .attr('height', bbox.height + 4)
            .attr('fill', 'none')
            .attr('stroke', this.legendConfig.borderColor)
            .attr('stroke-width', this.legendConfig.borderWidth);
        }
      });
    }
  }

  private renderFunnelChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [100, 80, 60, 40, 20];
    const labels = ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5'];

    const total = d3.sum(data);
    const funnelWidth = (width - 100) * plotMultiplier;
    const funnelHeight = (height - 100) * plotMultiplier;
    const xOffset = (width - funnelWidth) / 2;
    const yOffset = 50;

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: string | number) => this.dataColors[+i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // Group for funnel
    const g = svg
      .append('g')
      .attr('transform', `translate(${xOffset}, ${yOffset})`);

    // Build trapezoids
    const funnelStepHeight = funnelHeight / data.length;
    const paths: any[] = [];

    data.forEach((d, i) => {
      const topWidth =
        i === 0 ? funnelWidth : (data[i - 1] / data[0]) * funnelWidth;
      const bottomWidth = (d / data[0]) * funnelWidth;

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
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Apply colors + highlight
    funnel.each((d: any, i: number, nodes: any[]) => {
      const element = d3.select(nodes[i]);
      const shouldHighlight = this.chartService.shouldHighlight(
        d.value,
        i,
        data,
        this.highlightConfig
      );

      if (shouldHighlight && this.highlightConfig?.enabled) {
        const highlightStyles = this.chartService.getHighlightStyles(
          this.highlightConfig
        );
        Object.keys(highlightStyles).forEach((key) => {
          element.style(key, highlightStyles[key]);
        });

        if (this.highlightConfig.animationEnabled) {
          const filter = svg
            .append('defs')
            .append('filter')
            .attr('id', `glow-funnel-${i}`)
            .attr('x', '-50%')
            .attr('y', '-50%')
            .attr('width', '200%')
            .attr('height', '200%');

          filter
            .append('feGaussianBlur')
            .attr('stdDeviation', '4')
            .attr('result', 'coloredBlur');

          const feMerge = filter.append('feMerge');
          feMerge.append('feMergeNode').attr('in', 'coloredBlur');
          feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

          element.style('filter', `url(#glow-funnel-${i})`);
        }
      } else {
        element.attr('fill', color(i.toString()));
      }
    });

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      funnel
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.value,
            this.tooltipConfig
          );
          const percentage = ((d.value / total) * 100).toFixed(
            this.tooltipConfig.decimalPlaces
          );
          const isHighlighted = this.chartService.shouldHighlight(
            d.value,
            d.index,
            data,
            this.highlightConfig
          );

          let tooltipContent = `
          <div><strong>Stage:</strong> ${d.label}</div>
          <div><strong>Value:</strong> ${formattedValue}</div>
          <div><strong>% of Total:</strong> ${percentage}%</div>
        `;
          if (isHighlighted && this.highlightConfig?.enabled) {
            tooltipContent += `<div style="color: ${this.highlightConfig.color}; font-weight: bold;">⚡ Highlighted</div>`;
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
    if (this.dataLabelsConfig?.enabled) {
      g.selectAll('text.data-label')
        .data(paths)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (d) => width / 2 - xOffset)
        .attr('y', (d) => d.points[0][1] + funnelStepHeight / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d) => d.value);
    }

    // Legend
    if (this.legendEnabled) {
      const legendX = plotMultiplier > 1 ? width - 100 : width - 120;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, 60)`);

      labels.forEach((label, i) => {
        const legendRow = legend
          .append('g')
          .attr('transform', `translate(0, ${i * 20})`);

        legendRow
          .append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', color(i.toString()));

        legendRow
          .append('text')
          .attr('x', 18)
          .attr('y', 10)
          .attr('text-anchor', 'start')
          .style('font-family', this.legendConfig?.fontFamily || 'Arial')
          .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
          .style('fill', this.legendConfig?.color || '#000000')
          .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
          .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
          .style(
            'text-decoration',
            this.legendConfig?.underline ? 'underline' : 'none'
          )
          .text(label);
      });
    }
  }

  private renderAreaChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    const data = [
      { x: 0, y: 30 },
      { x: 1, y: 80 },
      { x: 2, y: 45 },
      { x: 3, y: 60 },
      { x: 4, y: 20 },
      { x: 5, y: 90 },
      { x: 6, y: 50 },
    ];

    const labels = [
      'Cat 1',
      'Cat 2',
      'Cat 3',
      'Cat 4',
      'Cat 5',
      'Cat 6',
      'Cat 7',
    ];

    const baseMargin = { top: 40, right: 120, bottom: 40, left: 50 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX =
      margin.left + (width - margin.left - margin.right - plotWidth) / 2;
    const plotY =
      margin.top + (height - margin.top - margin.bottom - plotHeight) / 2;

    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.x) as [number, number])
      .range([0, plotWidth]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.y) as number])
      .nice()
      .range([plotHeight, 0]);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: string | number) => this.dataColors[+i % this.dataColors.length]
        : '#007bff';

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // Area generator
    const areaGenerator = d3
      .area()
      .x((d) => x(d.x))
      .y0(plotHeight)
      .y1((d) => y(d.y))
      .curve(d3.curveMonotoneX);

    // Draw area
    plotGroup
      .append('path')
      .datum(data)
      .attr('fill', color)
      .attr('opacity', 0.6)
      .attr('d', areaGenerator as any); // cast only here if needed

    // Draw line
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
      .attr('d', lineGenerator);

    // Tooltip circles
    if (this.tooltipConfig?.enabled && this.tooltip) {
      plotGroup
        .selectAll('circle')
        .data(data)
        .join('circle')
        .attr('cx', (d) => x(d.x))
        .attr('cy', (d) => y(d.y))
        .attr('r', 5)
        .attr('fill', color)
        .style('cursor', 'pointer')
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.y,
            this.tooltipConfig
          );
          const tooltipContent = `
          <div><strong>${labels[d.x]}</strong></div>
          <div><strong>Value:</strong> ${formattedValue}</div>
        `;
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

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x).tickFormat((d) => labels[d as number]));

    plotGroup.append('g').call(d3.axisLeft(y));

    // Data labels
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.data-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (d) => x(d.x))
        .attr('y', (d) => y(d.y) - 8)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .style('font-weight', this.dataLabelsConfig.bold ? 'bold' : 'normal')
        .style('font-style', this.dataLabelsConfig.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.dataLabelsConfig.underline ? 'underline' : 'none'
        )
        .text((d) => d.y);
    }

    // Legend
    if (this.legendEnabled) {
      const legendX =
        plotMultiplier > 1 ? width - 80 : width - margin.right + 50;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, ${margin.top})`);

      const legendRow = legend.append('g');
      legendRow
        .append('rect')
        .attr('width', 12)
        .attr('height', 12)
        .attr('fill', color);

      legendRow
        .append('text')
        .attr('x', 18)
        .attr('y', 10)
        .style('font-family', this.legendConfig?.fontFamily || 'Arial')
        .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
        .style('fill', this.legendConfig?.color || '#000000')
        .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
        .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.legendConfig?.underline ? 'underline' : 'none'
        )
        .text('Area');
    }
  }

  private renderHistogramChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // Example continuous data
    const data = [
      12, 12, 12, 20, 21, 25, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50,
    ];

    const baseMargin = { top: 40, right: 80, bottom: 40, left: 50 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX =
      margin.left + (width - margin.left - margin.right - plotWidth) / 2;
    const plotY =
      margin.top + (height - margin.top - margin.bottom - plotHeight) / 2;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // X scale (linear, based on data range)
    const x = d3
      .scaleLinear()
      .domain([d3.min(data) as number, d3.max(data) as number])
      .range([0, plotWidth])
      .nice();

    // Generate bins
    const histogram = d3
      .histogram()
      .domain(x.domain() as [number, number])
      .thresholds(x.ticks(10)); // 10 bins

    const bins = histogram(data);

    // Y scale
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(bins, (d) => d.length) as number])
      .range([plotHeight, 0])
      .nice();

    // Color scale
    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // Draw bars
    const bars = plotGroup
      .selectAll('rect')
      .data(bins)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.x0 as number)!)
      .attr('y', (d) => y(d.length))
      .attr('width', (d) => x(d.x1 as number)! - x(d.x0 as number)! - 1) // 1px gap
      .attr('height', (d) => plotHeight - y(d.length))
      .attr('fill', (_, i) => color(i))
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      bars
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formatted = this.chartService.formatTooltipValue(
            d.length,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1).html(
            `<div><strong>Range:</strong> ${d.x0} - ${d.x1}</div><div><strong>Count:</strong> ${formatted}</div>`
          );
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // Optional data labels
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.data-label')
        .data(bins)
        .enter()
        .append('text')
        .attr(
          'x',
          (d) =>
            x(d.x0 as number)! + (x(d.x1 as number)! - x(d.x0 as number)!) / 2
        )
        .attr('y', (d) => y(d.length) - 5)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .text((d) => d.length);
    }
  }
  private renderParetoChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // Example data
    const data = [
      { label: 'A', value: 40 },
      { label: 'B', value: 20 },
      { label: 'C', value: 15 },
      { label: 'D', value: 10 },
      { label: 'E', value: 5 },
    ];

    // Sort descending by value
    const sortedData = data.sort((a, b) => b.value - a.value);

    // Compute cumulative percentage
    const total = d3.sum(sortedData, (d) => d.value);
    let cumulative = 0;
    const cumulativeData = sortedData.map((d) => {
      cumulative += d.value;
      return { ...d, cumulative: (cumulative / total) * 100 };
    });

    const baseMargin = { top: 40, right: 60, bottom: 40, left: 50 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX =
      margin.left + (width - margin.left - margin.right - plotWidth) / 2;
    const plotY =
      margin.top + (height - margin.top - margin.bottom - plotHeight) / 2;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // Scales
    const x = d3
      .scaleBand()
      .domain(cumulativeData.map((d) => d.label))
      .range([0, plotWidth])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(cumulativeData, (d) => d.value) as number])
      .nice()
      .range([plotHeight, 0]);

    const yRight = d3.scaleLinear().domain([0, 100]).range([plotHeight, 0]);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // Bars
    const bars = plotGroup
      .selectAll('rect')
      .data(cumulativeData)
      .enter()
      .append('rect')
      .attr('x', (d) => x(d.label)!)
      .attr('y', (d) => y(d.value))
      .attr('width', x.bandwidth())
      .attr('height', (d) => plotHeight - y(d.value))
      .attr('fill', (_, i) => color(i))
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Line (cumulative percentage)
    const lineGenerator = d3
      .line()
      .x((d) => x(d.label)! + x.bandwidth() / 2)
      .y((d) => yRight(d.cumulative))
      .curve(d3.curveMonotoneX);

    plotGroup
      .append('path')
      .datum(cumulativeData)
      .attr('fill', 'none')
      .attr('stroke', '#ff0000')
      .attr('stroke-width', 2)
      .attr('d', lineGenerator);

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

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

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      bars
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.value,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1).html(
            `<div><strong>${
              d.label
            }</strong></div><div>Value: ${formattedValue}</div><div>Cumulative: ${d.cumulative.toFixed(
              2
            )}%</div>`
          );
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // Optional data labels
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.data-label')
        .data(cumulativeData)
        .enter()
        .append('text')
        .attr('x', (d) => x(d.label)! + x.bandwidth() / 2)
        .attr('y', (d) => y(d.value) - 5)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .text((d) => d.value);
    }
    // Legend
    if (this.legendEnabled) {
      const legendX = plotMultiplier > 1 ? width - 120 : width - 140;
      const legend = svg
        .append('g')
        .attr('transform', `translate(${legendX}, 40)`);

      // Bars legend
      const barLegend = legend.append('g').attr('transform', 'translate(0,0)');
      barLegend
        .append('rect')
        .attr('width', 12)
        .attr('height', 12)
        .attr('fill', color(0));
      barLegend
        .append('text')
        .attr('x', 18)
        .attr('y', 10)
        .style('font-family', this.legendConfig?.fontFamily || 'Arial')
        .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
        .style('fill', this.legendConfig?.color || '#000000')
        .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
        .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.legendConfig?.underline ? 'underline' : 'none'
        )
        .text('Values');

      // Line legend
      const lineLegend = legend
        .append('g')
        .attr('transform', 'translate(0,20)');
      lineLegend
        .append('line')
        .attr('x1', 0)
        .attr('y1', 6)
        .attr('x2', 12)
        .attr('y2', 6)
        .attr('stroke', '#ff0000')
        .attr('stroke-width', 2);
      lineLegend
        .append('text')
        .attr('x', 18)
        .attr('y', 10)
        .style('font-family', this.legendConfig?.fontFamily || 'Arial')
        .style('font-size', `${this.legendConfig?.fontSize || 12}px`)
        .style('fill', this.legendConfig?.color || '#000000')
        .style('font-weight', this.legendConfig?.bold ? 'bold' : 'normal')
        .style('font-style', this.legendConfig?.italic ? 'italic' : 'normal')
        .style(
          'text-decoration',
          this.legendConfig?.underline ? 'underline' : 'none'
        )
        .text('Cumulative %');
    }
  }

  private renderWaterfallChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    interface WaterfallDatum {
      label: string;
      value: number;
      start: number;
      end: number;
      isTotal?: boolean; // optional total flag
    }

    // Example data: positive and negative changes
    const data = [
      { label: 'Start', value: 100 },
      { label: 'Revenue', value: 50 },
      { label: 'Cost', value: -30 },
      { label: 'Profit', value: 20 },
      { label: 'End', value: 140 },
    ];

    const baseMargin = { top: 40, right: 120, bottom: 40, left: 50 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX =
      margin.left + (width - margin.left - margin.right - plotWidth) / 2;
    const plotY =
      margin.top + (height - margin.top - margin.bottom - plotHeight) / 2;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // Compute cumulative values
    let cumulative = 0;
    const waterfallData: WaterfallDatum[] = data.map((d) => {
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

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : (d: WaterfallDatum) => {
            if (d.isTotal) return '#007bff'; // blue for total
            return d.value >= 0 ? '#28a745' : '#dc3545'; // green for positive, red for negative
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
      .attr('fill', (d: WaterfallDatum, i: number) => color(d))
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default');

    // Axes
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));

    // Tooltip
    if (this.tooltipConfig?.enabled && this.tooltip) {
      plotGroup
        .selectAll('rect')
        .on('mouseover', (event: MouseEvent, d: WaterfallDatum) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.value,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1).html(`
            <div><strong>${d.label}</strong></div>
            <div>Value: ${formattedValue}</div>
            <div>Cumulative: ${d.end}</div>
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

    // Data labels
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.data-label')
        .data(waterfallData)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (d) => x(d.label)! + x.bandwidth() / 2)
        .attr('y', (d) => y(Math.max(d.start, d.end)) - 5)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily)
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .text((d) => d.value);
    }
  }

  private renderBulletChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // Example data: actual, target, and qualitative ranges
    const data = [
      { label: 'Revenue', ranges: [50, 100, 150], target: 120, actual: 110 },
      { label: 'Profit', ranges: [20, 50, 80], target: 60, actual: 55 },
      { label: 'Customer', ranges: [30, 70, 100], target: 85, actual: 90 },
    ];

    const baseMargin = { top: 40, right: 120, bottom: 40, left: 80 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX = margin.left;
    const plotY = margin.top;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.label))
      .range([0, plotHeight])
      .padding(0.4);

    const x = d3
      .scaleLinear()
      .domain([
        0,
        d3.max(data, (d) => Math.max(...d.ranges, d.target, d.actual))!,
      ])
      .range([0, plotWidth]);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // --- Draw qualitative ranges ---
    plotGroup
      .selectAll('g.range')
      .data(data)
      .enter()
      .append('g')
      .attr('class', 'range')
      .attr('transform', (d) => `translate(0, ${y(d.label)!})`)
      .each(function (this: SVGGElement, d, i) {
        // <--- type annotation here
        const g = d3.select(this);
        d.ranges.forEach((r, j) => {
          g.append('rect')
            .attr('x', 0)
            .attr('y', 0)
            .attr('height', y.bandwidth())
            .attr('width', x(r))
            .attr('fill', j === 0 ? '#ddd' : j === 1 ? '#bbb' : '#999');
        });
      });

    // --- Draw actual value bar ---
    plotGroup
      .selectAll('g.actual')
      .data(data)
      .enter()
      .append('g')
      .attr('class', 'actual')
      .attr(
        'transform',
        (d) => `translate(0, ${y(d.label)! + y.bandwidth() / 4})`
      )
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('height', y.bandwidth() / 2)
      .attr('width', (d) => x(d.actual))
      .attr('fill', (_, i) => color(i));

    // --- Draw target line ---
    plotGroup
      .selectAll('g.target')
      .data(data)
      .enter()
      .append('g')
      .attr('class', 'target')
      .attr('transform', (d) => `translate(${x(d.target)}, ${y(d.label)!})`)
      .append('line')
      .attr('y1', 0)
      .attr('y2', y.bandwidth())
      .attr('stroke', 'black')
      .attr('stroke-width', 2);

    // --- Axes ---
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x).ticks(5));

    plotGroup.append('g').call(d3.axisLeft(y));

    // --- Tooltip ---
    if (this.tooltipConfig?.enabled && this.tooltip) {
      plotGroup
        .selectAll('g.actual rect')
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.actual,
            this.tooltipConfig
          );
          const formattedTarget = this.chartService.formatTooltipValue(
            d.target,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1).html(
            `<div><strong>${d.label}</strong></div><div>Actual: ${formattedValue}</div><div>Target: ${formattedTarget}</div>`
          );
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // --- Data labels ---
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.data-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'data-label')
        .attr('x', (d) => x(d.actual) + 5) // place just after the actual bar
        .attr('y', (d) => y(d.label)! + y.bandwidth() / 2)
        .attr('dominant-baseline', 'middle')
        .attr('text-anchor', 'start')
        .style('font-family', this.dataLabelsConfig.fontFamily || 'Arial')
        .style('font-size', `${this.dataLabelsConfig.fontSize || 12}px`)
        .style('fill', this.dataLabelsConfig.color || '#000')
        .text((d) => d.actual);
    }
  }

  private renderBubbleChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // Example bubble data
    const data = [
      { x: 10, y: 20, r: 15, label: 'A' },
      { x: 30, y: 50, r: 25, label: 'B' },
      { x: 50, y: 40, r: 20, label: 'C' },
      { x: 70, y: 80, r: 30, label: 'D' },
    ];

    const baseMargin = { top: 40, right: 120, bottom: 60, left: 60 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX = margin.left;
    const plotY = margin.top;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // --- Scales ---
    const x = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.x)! * 1.1])
      .range([0, plotWidth]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.y)! * 1.1])
      .range([plotHeight, 0]);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // --- Bubbles ---
    const bubbles = plotGroup
      .selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d) => x(d.x))
      .attr('cy', (d) => y(d.y))
      .attr('r', (d) => d.r)
      .attr('fill', (_, i) => color(i))
      .attr('opacity', 0.7);

    // --- Tooltip ---
    if (this.tooltipConfig?.enabled && this.tooltip) {
      bubbles
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedX = this.chartService.formatTooltipValue(
            d.x,
            this.tooltipConfig
          );
          const formattedY = this.chartService.formatTooltipValue(
            d.y,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1)
            .html(`<div><strong>${d.label}</strong></div>
                 <div>X: ${formattedX}</div>
                 <div>Y: ${formattedY}</div>
                 <div>Size: ${d.r}</div>`);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // --- Data labels ---
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.label')
        .data(data)
        .enter()
        .append('text')
        .attr('x', (d) => x(d.x))
        .attr('y', (d) => y(d.y))
        .attr('dy', '.35em')
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily || 'Arial')
        .style('font-size', `${this.dataLabelsConfig.fontSize || 12}px`)
        .style('fill', this.dataLabelsConfig.color || '#000')
        .text((d) => d.label);
    }

    // --- Axes ---
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));

    // --- Legend (only if enabled) ---
    if (this.legendConfig?.enabled) {
      const legend = svg
        .append('g')
        .attr('class', 'legend')
        .attr(
          'transform',
          `translate(${width - margin.right + 20}, ${margin.top})`
        );

      const legendItems = legend
        .selectAll('g')
        .data(data.map((d, i) => ({ label: d.label, color: color(i) }))) // bind label + color
        .enter()
        .append('g')
        .attr('transform', (_, i) => `translate(0, ${i * 25})`);

      legendItems
        .append('rect')
        .attr('width', 18)
        .attr('height', 18)
        .attr('fill', (d) => d.color);

      legendItems
        .append('text')
        .attr('x', 24)
        .attr('y', 9)
        .attr('dy', '0.35em')
        .style('font-family', 'Arial')
        .style('font-size', '12px')
        .text((d) => d.label);
    }
  }

  private renderSankeyChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // Example Sankey data
    const data = {
      nodes: [
        { id: 'A', name: 'Source A' },
        { id: 'B', name: 'Source B' },
        { id: 'C', name: 'Source C' },
        { id: 'X', name: 'Middle X' },
        { id: 'Y', name: 'Middle Y' },
        { id: 'Z', name: 'Target Z' },
        { id: 'W', name: 'Target W' },
      ],
      links: [
        { source: 'A', target: 'X', value: 10 },
        { source: 'A', target: 'Y', value: 15 },
        { source: 'B', target: 'X', value: 20 },
        { source: 'B', target: 'Y', value: 8 },
        { source: 'C', target: 'Y', value: 12 },
        { source: 'X', target: 'Z', value: 25 },
        { source: 'X', target: 'W', value: 5 },
        { source: 'Y', target: 'Z', value: 20 },
        { source: 'Y', target: 'W', value: 15 },
      ],
    };

    const baseMargin = { top: 40, right: 120, bottom: 60, left: 60 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX = margin.left;
    const plotY = margin.top;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // --- Prepare Sankey Data ---
    // Create a simple layout algorithm
    const nodeMap = new Map();
    data.nodes.forEach((node, i) => {
      nodeMap.set(node.id, { ...node, index: i });
    });

    // Calculate node positions and sizes
    const nodeColumns = this.calculateNodeColumns(data);
    const nodeHeights = this.calculateNodeHeights(data);
    const columnWidth =
      plotWidth / (Math.max(...Object.values(nodeColumns)) + 1);

    // Position nodes
    const processedNodes = data.nodes.map((node) => {
      const column = nodeColumns[node.id];
      const height = nodeHeights[node.id];
      return {
        ...node,
        x: column * columnWidth,
        y: 0, // Will be calculated based on layout
        width: Math.min(columnWidth * 0.3, 20),
        height: Math.max(height * 2, 20), // Scale height based on value
      };
    });

    // Layout nodes vertically in each column
    this.layoutNodesVertically(processedNodes, plotHeight, nodeColumns);

    // Process links
    const processedLinks = data.links.map((link) => {
      const sourceNode = processedNodes.find((n) => n.id === link.source)!;
      const targetNode = processedNodes.find((n) => n.id === link.target)!;

      return {
        ...link,
        source: sourceNode,
        target: targetNode,
        width: Math.max(link.value, 2), // Minimum width for visibility
      };
    });

    // --- Color Scale ---
    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // --- Draw Links (flows) ---
    const linkGenerator = d3
      .linkHorizontal()
      .source((d: any) => [
        d.source.x + d.source.width,
        d.source.y + d.source.height / 2,
      ])
      .target((d: any) => [d.target.x, d.target.y + d.target.height / 2]);

    const links = plotGroup
      .selectAll('path.link')
      .data(processedLinks)
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', linkGenerator as any)
      .style('stroke', (_, i) => color(i))
      .style('stroke-width', (d) => d.width)
      .style('fill', 'none')
      .style('opacity', 0.6)
      .style('stroke-linecap', 'round');

    // --- Draw Nodes ---
    const nodes = plotGroup
      .selectAll('rect.node')
      .data(processedNodes)
      .enter()
      .append('rect')
      .attr('class', 'node')
      .attr('x', (d) => d.x)
      .attr('y', (d) => d.y)
      .attr('width', (d) => d.width)
      .attr('height', (d) => d.height)
      .attr('fill', (_, i) => color(i))
      .attr('stroke', '#fff')
      .attr('stroke-width', 1);

    // --- Tooltip ---
    if (this.tooltipConfig?.enabled && this.tooltip) {
      // Node tooltips
      nodes
        .on('mouseover', (event: MouseEvent, d: any) => {
          const nodeValue = this.getNodeValue(d.id, data.links);
          const formattedValue = this.chartService.formatTooltipValue(
            nodeValue,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1)
            .html(`<div><strong>${d.name}</strong></div>
                 <div>Total Value: ${formattedValue}</div>`);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));

      // Link tooltips
      links
        .on('mouseover', (event: MouseEvent, d: any) => {
          const formattedValue = this.chartService.formatTooltipValue(
            d.value,
            this.tooltipConfig
          );
          this.tooltip!.style('opacity', 1)
            .html(`<div><strong>${d.source.name} → ${d.target.name}</strong></div>
                 <div>Flow: ${formattedValue}</div>`);
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // --- Data labels ---
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.node-label')
        .data(processedNodes)
        .enter()
        .append('text')
        .attr('class', 'node-label')
        .attr('x', (d) => d.x + d.width + 5)
        .attr('y', (d) => d.y + d.height / 2)
        .attr('dy', '.35em')
        .attr('text-anchor', 'start')
        .style('font-family', this.dataLabelsConfig.fontFamily || 'Arial')
        .style('font-size', `${this.dataLabelsConfig.fontSize || 12}px`)
        .style('fill', this.dataLabelsConfig.color || '#000')
        .text((d) => d.name);
    }

    // --- Legend (only if enabled) ---
    if (this.legendConfig?.enabled) {
      const legend = svg
        .append('g')
        .attr('class', 'legend')
        .attr(
          'transform',
          `translate(${width - margin.right + 20}, ${margin.top})`
        );

      const legendItems = legend
        .selectAll('g')
        .data(
          processedNodes.map((d, i) => ({ label: d.name, color: color(i) }))
        )
        .enter()
        .append('g')
        .attr('transform', (_, i) => `translate(0, ${i * 25})`);

      legendItems
        .append('rect')
        .attr('width', 18)
        .attr('height', 18)
        .attr('fill', (d) => d.color);

      legendItems
        .append('text')
        .attr('x', 24)
        .attr('y', 9)
        .attr('dy', '0.35em')
        .style('font-family', 'Arial')
        .style('font-size', '12px')
        .text((d) => d.label);
    }
  }

  // Helper methods for Sankey layout
  private calculateNodeColumns(data: any): { [key: string]: number } {
    const columns: { [key: string]: number } = {};
    const visited = new Set<string>();

    // Find source nodes (no incoming links)
    const sourceNodes = data.nodes.filter(
      (node: any) => !data.links.some((link: any) => link.target === node.id)
    );

    // BFS to assign columns
    let currentColumn = 0;
    let queue = sourceNodes.map((node: any) => ({ id: node.id, column: 0 }));

    while (queue.length > 0) {
      const nextQueue: any[] = [];

      queue.forEach(({ id, column }) => {
        if (!visited.has(id)) {
          visited.add(id);
          columns[id] = column;

          // Find target nodes
          data.links
            .filter((link: any) => link.source === id)
            .forEach((link: any) => {
              if (!visited.has(link.target)) {
                nextQueue.push({ id: link.target, column: column + 1 });
              }
            });
        }
      });

      queue = nextQueue;
      currentColumn++;
    }

    return columns;
  }

  private calculateNodeHeights(data: any): { [key: string]: number } {
    const heights: { [key: string]: number } = {};

    data.nodes.forEach((node: any) => {
      const incomingValue = data.links
        .filter((link: any) => link.target === node.id)
        .reduce((sum: number, link: any) => sum + link.value, 0);

      const outgoingValue = data.links
        .filter((link: any) => link.source === node.id)
        .reduce((sum: number, link: any) => sum + link.value, 0);

      heights[node.id] = Math.max(incomingValue, outgoingValue, 5);
    });

    return heights;
  }

  private layoutNodesVertically(
    nodes: any[],
    plotHeight: number,
    nodeColumns: { [key: string]: number }
  ) {
    const columnGroups: { [column: number]: any[] } = {};

    // Group nodes by column
    nodes.forEach((node) => {
      const column = nodeColumns[node.id];
      if (!columnGroups[column]) {
        columnGroups[column] = [];
      }
      columnGroups[column].push(node);
    });

    // Layout each column
    Object.values(columnGroups).forEach((columnNodes) => {
      const totalHeight = columnNodes.reduce(
        (sum, node) => sum + node.height,
        0
      );
      const spacing = Math.max(
        (plotHeight - totalHeight) / (columnNodes.length + 1),
        10
      );

      let currentY = spacing;
      columnNodes.forEach((node) => {
        node.y = currentY;
        currentY += node.height + spacing;
      });
    });
  }

  private getNodeValue(nodeId: string, links: any[]): number {
    const incomingValue = links
      .filter((link) => link.target === nodeId)
      .reduce((sum, link) => sum + link.value, 0);

    const outgoingValue = links
      .filter((link) => link.source === nodeId)
      .reduce((sum, link) => sum + link.value, 0);

    return Math.max(incomingValue, outgoingValue);
  }

  /*   private renderTable(container: HTMLElement, data: any[]) {
    // Example data format:
    // const data = [
    //   { Name: "Alice", Age: 25, City: "New York" },
    //   { Name: "Bob", Age: 30, City: "Chicago" },
    //   { Name: "Charlie", Age: 28, City: "San Francisco" }
    // ];

    // Remove any old table
    d3.select(container).select('table').remove();

    // Get column names from keys of first row
    const columns = Object.keys(data[0]);

    // Create table
    const table = d3
      .select(container)
      .append('table')
      .attr('class', 'd3-table')
      .style('border-collapse', 'collapse')
      .style('width', '100%')
      .style('margin-top', '20px');

    // --- Table header ---
    const thead = table.append('thead');
    thead
      .append('tr')
      .selectAll('th')
      .data(columns)
      .enter()
      .append('th')
      .text((d) => d)
      .style('border', '1px solid #ccc')
      .style('padding', '8px')
      .style('background-color', '#f2f2f2')
      .style('text-align', 'left');

    // --- Table body ---
    const tbody = table.append('tbody');

    const rows = tbody.selectAll('tr').data(data).enter().append('tr');

    rows
      .selectAll('td')
      .data((d) => columns.map((col) => d[col]))
      .enter()
      .append('td')
      .text((d) => d)
      .style('border', '1px solid #ccc')
      .style('padding', '8px')
      .style('text-align', 'left');
  }
  private renderSolidGaugeChart(
    svg: any,
    width: number,
    height: number,
    value: number, // Current value
    min: number = 0, // Minimum value
    max: number = 100, // Maximum value
    plotMultiplier?: number
  ) {
    const effectiveMultiplier = plotMultiplier ?? Math.min(width, height) / 300;
    // --- Basic setup ---
    const radius = (Math.min(width, height) / 2) * effectiveMultiplier - 20;
    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // --- Scales ---
    const scale = d3
      .scaleLinear()
      .domain([min, max])
      .range([-Math.PI / 2, Math.PI / 2]);

    // Use provided colors or fallback
    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? () => this.dataColors[0] // solid gauge usually has one series
        : d3.scaleLinear().domain([min, max]).range(['#ff0000', '#00ff00']);

    // --- Background arc ---
    const backgroundArc = d3
      .arc()
      .innerRadius(radius * 0.7)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    g.append('path')
      .attr('d', backgroundArc as any)
      .attr('fill', '#eee');

    // --- Foreground arc (current value) ---
    const foregroundArc = d3
      .arc()
      .innerRadius(radius * 0.7)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(scale(value));

    g.append('path')
      .attr('d', foregroundArc as any)
      .attr('fill', typeof color === 'function' ? color(value) : color);

    // --- Needle ---
    const needleLength = radius * 0.7;
    const needleAngle = scale(value);

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', needleLength * Math.cos(needleAngle - Math.PI / 2))
      .attr('y2', needleLength * Math.sin(needleAngle - Math.PI / 2))
      .attr('stroke', '#000')
      .attr('stroke-width', 3);

    // Needle center circle
    g.append('circle')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 5)
      .attr('fill', '#000');

    // --- Value label (only if enabled) ---
    if (this.dataLabelsConfig?.enabled) {
      g.append('text')
        .attr('x', 0)
        .attr('y', radius * 0.5)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily || 'Arial')
        .style('font-size', `${this.dataLabelsConfig.fontSize || 16}px`)
        .style('fill', this.dataLabelsConfig.color || '#000')
        .style('font-weight', 'bold')
        .text(`${value}`);
    }

    // --- Optional ticks ---
    const numTicks = 5;
    const tickData = d3
      .range(numTicks)
      .map((i) => min + (i * (max - min)) / (numTicks - 1));

    g.selectAll('line.ticks')
      .data(tickData)
      .enter()
      .append('line')
      .attr('x1', (d) => (radius * 0.7 - 5) * Math.cos(scale(d) - Math.PI / 2))
      .attr('y1', (d) => (radius * 0.7 - 5) * Math.sin(scale(d) - Math.PI / 2))
      .attr('x2', (d) => radius * Math.cos(scale(d) - Math.PI / 2))
      .attr('y2', (d) => radius * Math.sin(scale(d) - Math.PI / 2))
      .attr('stroke', '#000')
      .attr('stroke-width', 2);

    g.selectAll('text.ticks')
      .data(tickData)
      .enter()
      .append('text')
      .attr('x', (d) => (radius * 0.7 - 15) * Math.cos(scale(d) - Math.PI / 2))
      .attr(
        'y',
        (d) => (radius * 0.7 - 15) * Math.sin(scale(d) - Math.PI / 2) + 5
      )
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .text((d) => d.toString());
  }

  private renderBoxPlotChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number = 1
  ) {
    // Example dataset (replace with yours)
    const data = [
      [5, 7, 8, 5, 6, 9, 4, 6, 8, 7, 20], // Group 1 (outlier 20)
      [7, 8, 6, 9, 10, 8, 7, 9, 11, 30], // Group 2 (outlier 30)
      [15, 17, 16, 18, 20, 19, 14, 15], // Group 3 (no outliers)
    ];

    svg.selectAll('*').remove();

    const plotWidth = width * plotMultiplier;
    const plotHeight = height * plotMultiplier;

    const margin = { top: 20, right: 30, bottom: 40, left: 40 };
    const innerWidth = plotWidth - margin.left - margin.right;
    const innerHeight = plotHeight - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // --- Tooltip div ---
    const tooltip = d3
      .select('body')
      .append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#333')
      .style('color', '#fff')
      .style('padding', '5px 8px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none');

    const allValues = data.flat();
    const y = d3
      .scaleLinear()
      .domain([d3.min(allValues)!, d3.max(allValues)!])
      .range([innerHeight, 0])
      .nice();

    const x = d3
      .scaleBand()
      .domain(data.map((_, i) => i.toString()))
      .range([0, innerWidth])
      .padding(0.5);

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x));
    g.append('g').call(d3.axisLeft(y));

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // Draw each box
    data.forEach((group, i) => {
      const sorted = group.slice().sort(d3.ascending);
      const q1 = d3.quantile(sorted, 0.25)!;
      const median = d3.quantile(sorted, 0.5)!;
      const q3 = d3.quantile(sorted, 0.75)!;
      const iqr = q3 - q1;
      const lowerFence = q1 - 1.5 * iqr;
      const upperFence = q3 + 1.5 * iqr;

      const min = d3.min(sorted.filter((d) => d >= lowerFence))!;
      const max = d3.max(sorted.filter((d) => d <= upperFence))!;
      const outliers = sorted.filter((d) => d < lowerFence || d > upperFence);

      const boxWidth = x.bandwidth();
      const center = x(i.toString())! + boxWidth / 2;

      // Whiskers
      g.append('line')
        .attr('x1', center)
        .attr('x2', center)
        .attr('y1', y(min))
        .attr('y2', y(max))
        .attr('stroke', 'black');

      // Box (Q1 to Q3)
      g.append('rect')
        .attr('x', x(i.toString())!)
        .attr('y', y(q3))
        .attr('width', boxWidth)
        .attr('height', y(q1) - y(q3))
        .attr('fill', color(i))
        .attr('opacity', 0.6)
        .attr('stroke', 'black');

      // Median line
      g.append('line')
        .attr('x1', x(i.toString())!)
        .attr('x2', x(i.toString())! + boxWidth)
        .attr('y1', y(median))
        .attr('y2', y(median))
        .attr('stroke', 'black');

      // Min whisker
      g.append('line')
        .attr('x1', center - boxWidth / 4)
        .attr('x2', center + boxWidth / 4)
        .attr('y1', y(min))
        .attr('y2', y(min))
        .attr('stroke', 'black');

      // Max whisker
      g.append('line')
        .attr('x1', center - boxWidth / 4)
        .attr('x2', center + boxWidth / 4)
        .attr('y1', y(max))
        .attr('y2', y(max))
        .attr('stroke', 'black');

      // --- Outliers with tooltip ---
      g.selectAll(`circle.outlier-${i}`)
        .data(outliers)
        .enter()
        .append('circle')
        .attr('class', `outlier-${i}`)
        .attr('cx', center)
        .attr('cy', (d) => y(d))
        .attr('r', 4)
        .attr('fill', 'red')
        .attr('stroke', 'black')
        .on('mouseover', function (event, d) {
          tooltip.style('opacity', 1).html(`Outlier: <b>${d}</b>`);
        })
        .on('mousemove', function (event) {
          tooltip
            .style('left', event.pageX + 10 + 'px')
            .style('top', event.pageY - 20 + 'px');
        })
        .on('mouseout', function () {
          tooltip.style('opacity', 0);
        });

      // Optional: median label
      if (this.dataLabelsConfig?.enabled) {
        g.append('text')
          .attr('x', center)
          .attr('y', y(median) - 5)
          .attr('text-anchor', 'middle')
          .style('font-size', `${this.dataLabelsConfig.fontSize || 12}px`)
          .style('font-family', this.dataLabelsConfig.fontFamily || 'Arial')
          .style('fill', this.dataLabelsConfig.color || '#000')
          .text(median);
      }
    });
  }

  private renderScatterPlotChart(
    svg: any,
    width: number,
    height: number,
    plotMultiplier: number
  ) {
    // --- Example data ---
    const data = [
      { x: 10, y: 20, label: 'A' },
      { x: 30, y: 50, label: 'B' },
      { x: 50, y: 40, label: 'C' },
      { x: 70, y: 80, label: 'D' },
    ];

    const baseMargin = { top: 40, right: 120, bottom: 60, left: 60 };
    const margin = { ...baseMargin };

    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const plotX = margin.left;
    const plotY = margin.top;

    const plotGroup = svg
      .append('g')
      .attr('transform', `translate(${plotX}, ${plotY})`);

    // --- Scales ---
    const x = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.x)! * 1.1])
      .range([0, plotWidth]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.y)! * 1.1])
      .range([plotHeight, 0]);

    const color: any =
      this.dataColorsEnabled && this.dataColors.length
        ? (i: number) => this.dataColors[i % this.dataColors.length]
        : d3.scaleOrdinal(d3.schemeCategory10);

    // --- Scatter points ---
    const points = plotGroup
      .selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d) => x(d.x))
      .attr('cy', (d) => y(d.y))
      .attr('r', 6)
      .attr('fill', (_, i) => color(i))
      .attr('opacity', 0.8);

    // --- Tooltip ---
    if (this.tooltipConfig?.enabled && this.tooltip) {
      points
        .on('mouseover', (event: MouseEvent, d: any) => {
          this.tooltip!.style('opacity', 1).html(
            `<div><strong>${d.label}</strong></div><div>X: ${d.x}</div><div>Y: ${d.y}</div>`
          );
        })
        .on('mousemove', (event: MouseEvent) => {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        })
        .on('mouseout', () => this.tooltip!.style('opacity', 0));
    }

    // --- Data labels ---
    if (this.dataLabelsConfig?.enabled) {
      plotGroup
        .selectAll('text.data-label')
        .data(data)
        .enter()
        .append('text')
        .attr('x', (d) => x(d.x))
        .attr('y', (d) => y(d.y) - 10)
        .attr('text-anchor', 'middle')
        .style('font-family', this.dataLabelsConfig.fontFamily || 'Arial')
        .style('font-size', `${this.dataLabelsConfig.fontSize || 12}px`)
        .style('fill', this.dataLabelsConfig.color || '#000')
        .text((d) => d.label);
    }

    // --- Axes ---
    plotGroup
      .append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    plotGroup.append('g').call(d3.axisLeft(y));

    // --- Legend ---
    if (this.legendConfig?.enabled) {
      const legend = svg
        .append('g')
        .attr('class', 'legend')
        .attr(
          'transform',
          `translate(${width - margin.right + 20}, ${margin.top})`
        );

      const legendItems = legend
        .selectAll('g')
        .data(data)
        .enter()
        .append('g')
        .attr('transform', (_, i) => `translate(0, ${i * 25})`);

      legendItems
        .append('rect')
        .attr('width', 18)
        .attr('height', 18)
        .attr('fill', (_, i) => color(i));

      legendItems
        .append('text')
        .attr('x', 24)
        .attr('y', 9)
        .attr('dy', '0.35em')
        .style('font-family', 'Arial')
        .style('font-size', '12px')
        .text((d) => d.label);
    }
  }
  private wordCloudPositions: any[] = []; // store positions globally in the class

  private renderWordCloud(
    svg: any,
    width: number,
    height: number,
    data: { text: string; value: number }[],
    plotMultiplier: number = 1
  ) {
    if (!data || !data.length) return;

    const minSize = 12;
    const maxSize = 60;
    const sizeScale = d3
      .scaleLinear()
      .domain([d3.min(data, (d) => d.value)!, d3.max(data, (d) => d.value)!])
      .range([minSize, maxSize]);

    // Define the draw function first
    const draw = (words: any[]) => {
      svg.selectAll('*').remove();
      const g = svg
        .append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`);

      g.selectAll('text')
        .data(words)
        .enter()
        .append('text')
        .style('font-size', (d) => d.size + 'px')
        .style('font-family', 'Impact')
        .style('fill', (_: any, i: number) => {
          return this.dataColorsEnabled && this.dataColors?.length
            ? this.dataColors[i % this.dataColors.length]
            : d3.schemeCategory10[i % 10];
        })
        .attr('text-anchor', 'middle')
        .attr(
          'transform',
          (d) => `translate(${d.x}, ${d.y})rotate(${d.rotate})`
        )
        .text((d) => d.text)
        .on('mouseover', (event: MouseEvent, d: any) => {
          if (this.tooltipConfig?.enabled && this.tooltip) {
            this.tooltip!.style('opacity', 1).html(
              `<strong>${d.text}</strong><br/>Value: ${d.value}`
            );
          }
        })
        .on('mousemove', (event: MouseEvent) => {
          if (this.tooltip) {
            this.tooltip!.style('left', `${event.pageX + 15}px`).style(
              'top',
              `${event.pageY - 10}px`
            );
          }
        })
        .on('mouseout', () => {
          if (this.tooltip) this.tooltip!.style('opacity', 0);
        });
    };

    // Then use it in the layout
    const layout = cloud()
      .size([width * plotMultiplier, height * plotMultiplier])
      .words(
        data.map((d) => ({
          text: d.text,
          value: d.value,
          size: sizeScale(d.value),
        }))
      )
      .padding(5)
      .rotate(() => Math.random() * 60 - 30)
      .font('Impact')
      .fontSize((d) => d.size)
      .on('end', draw);

    layout.start();
  }

  private renderCombinationChart(
    svg: any,
    width: number,
    height: number,
    categories: string[],
    columnData: number[],
    lineData: number[],
    plotMultiplier: number = 1
  ) {
    if (!categories || !categories.length) return;

    svg.selectAll('*').remove();

    const margin = { top: 40, right: 60, bottom: 40, left: 50 };
    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // --- Scales ---
    const x = d3
      .scaleBand()
      .domain(categories)
      .range([0, plotWidth])
      .padding(0.2);

    const yLeft = d3
      .scaleLinear()
      .domain([0, d3.max(columnData)! * 1.1])
      .range([plotHeight, 0])
      .nice();

    const yRight = d3
      .scaleLinear()
      .domain([0, d3.max(lineData)! * 1.1])
      .range([plotHeight, 0])
      .nice();

    // --- Axes ---
    g.append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    g.append('g').call(d3.axisLeft(yLeft));

    g.append('g')
      .attr('transform', `translate(${plotWidth},0)`)
      .call(d3.axisRight(yRight));

    // --- Colors ---
    const columnColor =
      this.dataColorsEnabled && this.dataColors?.length
        ? this.dataColors[0]
        : '#69b3a2';

    const lineColor =
      this.dataColorsEnabled && this.dataColors?.length > 1
        ? this.dataColors[1]
        : '#ff6347';

    // --- Bars (columns) ---
    g.selectAll('.bar')
      .data(columnData)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', (_, i) => x(categories[i])!)
      .attr('y', (d) => yLeft(d))
      .attr('width', x.bandwidth())
      .attr('height', (d) => plotHeight - yLeft(d))
      .attr('fill', columnColor)
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default')
      .on('mouseover', (event: MouseEvent, d: any, i: number) => {
        if (this.tooltipConfig?.enabled && this.tooltip) {
          this.tooltip!.style('opacity', 1).html(
            `<strong>${categories[i]}</strong><br/>Column: ${d}`
          );
        }
      })
      .on('mousemove', (event: MouseEvent) => {
        if (this.tooltip) {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        }
      })
      .on('mouseout', () => {
        if (this.tooltip) this.tooltip!.style('opacity', 0);
      });

    // --- Line ---
    const line = d3
      .line()
      .x((_, i) => x(categories[i])! + x.bandwidth() / 2)
      .y((d) => yRight(d));

    g.append('path')
      .datum(lineData)
      .attr('fill', 'none')
      .attr('stroke', lineColor)
      .attr('stroke-width', 2)
      .attr('d', line as any);

    // --- Line points ---
    g.selectAll('.line-point')
      .data(lineData)
      .enter()
      .append('circle')
      .attr('class', 'line-point')
      .attr('cx', (_, i) => x(categories[i])! + x.bandwidth() / 2)
      .attr('cy', (d) => yRight(d))
      .attr('r', 4)
      .attr('fill', lineColor)
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default')
      .on('mouseover', (event: MouseEvent, d: any, i: number) => {
        if (this.tooltipConfig?.enabled && this.tooltip) {
          this.tooltip!.style('opacity', 1).html(
            `<strong>${categories[i]}</strong><br/>Line: ${d}`
          );
        }
      })
      .on('mousemove', (event: MouseEvent) => {
        if (this.tooltip) {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        }
      })
      .on('mouseout', () => {
        if (this.tooltip) this.tooltip!.style('opacity', 0);
      });

    // --- Data labels ---
    if (this.dataLabelsConfig?.enabled) {
      // Column labels
      g.selectAll('.column-label')
        .data(columnData)
        .enter()
        .append('text')
        .attr('class', 'column-label')
        .attr('x', (_, i) => x(categories[i])! + x.bandwidth() / 2)
        .attr('y', (d) => yLeft(d) - 5)
        .attr('text-anchor', 'middle')
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .text((d) => d);

      // Line labels
      g.selectAll('.line-label')
        .data(lineData)
        .enter()
        .append('text')
        .attr('class', 'line-label')
        .attr('x', (_, i) => x(categories[i])! + x.bandwidth() / 2)
        .attr('y', (d) => yRight(d) - 8)
        .attr('text-anchor', 'middle')
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .text((d) => d);
    }
  }

  private renderStackedColumnChart(
    svg: any,
    width: number,
    height: number,
    categories: string[],
    seriesData: { name: string; values: number[] }[], // array of series
    plotMultiplier: number = 1
  ) {
    if (!categories || !categories.length || !seriesData || !seriesData.length)
      return;

    svg.selectAll('*').remove();

    const margin = { top: 40, right: 20, bottom: 40, left: 50 };
    const plotWidth = (width - margin.left - margin.right) * plotMultiplier;
    const plotHeight = (height - margin.top - margin.bottom) * plotMultiplier;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // --- X scale ---
    const x = d3
      .scaleBand()
      .domain(categories)
      .range([0, plotWidth])
      .padding(0.2);

    // --- Stack data ---
    const stackGenerator = d3
      .stack()
      .keys(seriesData.map((d) => d.name))
      .value((d: any, key) => d[key]);

    const stackedData = stackGenerator(
      categories.map((cat, i) => {
        const obj: any = {};
        seriesData.forEach((s) => (obj[s.name] = s.values[i]));
        return obj;
      })
    );

    // --- Y scale ---
    const y = d3
      .scaleLinear()
      .domain([
        0,
        d3.max(stackedData[stackedData.length - 1], (d) => d[1])! * 1.1,
      ])
      .range([plotHeight, 0])
      .nice();

    // --- Axes ---
    g.append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(x));

    g.append('g').call(d3.axisLeft(y));

    // --- Colors ---
    const colors = d3
      .scaleOrdinal(d3.schemeCategory10)
      .domain(seriesData.map((d) => d.name));

    // --- Draw stacked bars ---
    g.selectAll('.series')
      .data(stackedData)
      .enter()
      .append('g')
      .attr('class', 'series')
      .attr('fill', (d) => colors(d.key))
      .selectAll('rect')
      .data((d) => d)
      .enter()
      .append('rect')
      .attr('x', (_, i) => x(categories[i])!)
      .attr('y', (d) => y(d[1]))
      .attr('height', (d) => y(d[0]) - y(d[1]))
      .attr('width', x.bandwidth())
      .style('cursor', this.tooltipConfig?.enabled ? 'pointer' : 'default')
      .on('mouseover', (event: MouseEvent, d: any, i: number) => {
        if (this.tooltipConfig?.enabled && this.tooltip) {
          const target = event.currentTarget as HTMLElement; // cast to HTMLElement
          const parent = target.parentNode as SVGGElement; // cast parent to SVGGElement
          const seriesName = (d3.select(parent).datum() as any).key;

          this.tooltip!.style('opacity', 1).html(
            `<strong>${categories[i]}</strong><br/>${seriesName}: ${
              d[1] - d[0]
            }`
          );
        }
      })

      .on('mousemove', (event: MouseEvent) => {
        if (this.tooltip) {
          this.tooltip!.style('left', `${event.pageX + 15}px`).style(
            'top',
            `${event.pageY - 10}px`
          );
        }
      })
      .on('mouseout', () => {
        if (this.tooltip) this.tooltip!.style('opacity', 0);
      });

    // --- Legend ---
    const legend = svg
      .append('g')
      .attr('class', 'legend')
      .attr(
        'transform',
        `translate(${margin.left + plotWidth + 20}, ${margin.top})`
      );

    seriesData.forEach((s, i) => {
      const legendRow = legend
        .append('g')
        .attr('transform', `translate(0, ${i * 25})`);

      // Color box
      legendRow
        .append('rect')
        .attr('width', 18)
        .attr('height', 18)
        .attr('fill', colors(s.name));

      // Text label
      legendRow
        .append('text')
        .attr('x', 24)
        .attr('y', 14) // align middle vertically
        .text(s.name)
        .style('font-size', '12px')
        .style('fill', '#000');
    });

    // --- Data labels ---
    if (this.dataLabelsConfig?.enabled) {
      g.selectAll('.series')
        .data(stackedData)
        .enter()
        .append('g')
        .attr('class', 'series-label')
        .selectAll('text')
        .data((d) => d)
        .enter()
        .append('text')
        .attr('x', (_, i) => x(categories[i])! + x.bandwidth() / 2)
        .attr('y', (d) => {
          const height = y(d[0]) - y(d[1]); // height of this segment
          const yPos = y(d[1]) + height / 2; // middle of the segment
          return yPos;
        })
        .attr('text-anchor', 'middle')
        .attr('alignment-baseline', 'middle') // vertical align
        .style('font-size', `${this.dataLabelsConfig.fontSize}px`)
        .style('fill', this.dataLabelsConfig.color)
        .text((d) => d[1] - d[0]);
    }
  } */

  private applyBackground() {
    const container = this.chartContainer.nativeElement as HTMLElement;

    if (this.backgroundConfig?.enabled) {
      const { color, transparency, borderEnabled, borderColor, borderWidth } =
        this.backgroundConfig;

      // Convert transparency % to rgba alpha
      const alpha = transparency / 100;
      container.style.backgroundColor = this.hexToRgba(color, alpha);

      if (borderEnabled) {
        container.style.border = `${borderWidth}px solid ${borderColor}`;
      } else {
        container.style.border = 'none';
      }
    } else {
      container.style.background = 'transparent';
      container.style.border = 'none';
    }
  }

  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
