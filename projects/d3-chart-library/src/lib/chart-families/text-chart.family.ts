import * as d3 from 'd3';
import cloud from 'd3-cloud';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * Word Cloud Chart - displays words in varying sizes based on frequency
 */
export class WordCloudChart extends BaseChartRenderer {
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

    // Sample word cloud data
    const words =
      data && data.length > 0
        ? data.map((d: any) => ({ text: d.text, size: d.value }))
        : [
            { text: 'D3', size: 100 },
            { text: 'JavaScript', size: 80 },
            { text: 'Chart', size: 60 },
            { text: 'Visualization', size: 40 },
            { text: 'WordCloud', size: 20 },
            { text: 'SVG', size: 50 },
            { text: 'HTML', size: 30 },
            { text: 'CSS', size: 25 },
          ];

    const scale = d3
      .scaleLinear()
      .domain([
        d3.min(words, (d: any) => d.size) as number,
        d3.max(words, (d: any) => d.size) as number,
      ])
      .range([10, 40]);

    const layout = cloud()
      .size([width - 40, height - 40])
      .words(words)
      .padding(5)
      .rotate(() => ~~(Math.random() * 2) * 90)
      .font('Arial')
      .fontSize((d: any) => scale(d.size))
      .on('end', (words: any) => this.drawWords(g, words));

    layout.start();
  }

  private drawWords(g: any, words: any[]): void {
    const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

    g.selectAll('text')
      .data(words)
      .enter()
      .append('text')
      .attr('text-anchor', 'middle')
      .attr(
        'transform',
        (d: any) => `translate(${d.x},${d.y})rotate(${d.rotate})`
      )
      .style('font-size', (d: any) => `${d.size}px`)
      .style('fill', (d: any, i: number) => colorScale(String(i)))
      .text((d: any) => d.text);
  }
}
