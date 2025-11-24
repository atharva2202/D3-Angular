import * as d3 from 'd3';
import {
  sankey as d3sankey,
  sankeyLinkHorizontal,
  SankeyNode,
  SankeyLink,
} from 'd3-sankey';
import { BaseChartRenderer } from '../core/base-chart';
import { ChartOptions } from '../models/chart-config';

/**
 * Sankey Diagram - displays flow relationships between categories
 */
export class SankeyChart extends BaseChartRenderer {
  constructor(container: HTMLElement, options: ChartOptions) {
    super(container, options);
  }

  public render(data: any): void {
    this.clearChart();

    const container = d3.select(this.container);
    const { width, height } = this.options;

    const svg = container
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const g = svg.append('g').attr('transform', 'translate(40,40)');

    // Sample sankey data if not provided
    const sankey = d3sankey()
      .nodeWidth(15)
      .nodePadding(50)
      .size([width - 80, height - 80]);

    const graphData =
      data && (data as any).nodes ? data : this.getSampleSankeyData();

    const { nodes, links } = sankey(graphData as any);

    // Draw links
    const link = g
      .append('g')
      .selectAll('path')
      .data(links)
      .enter()
      .append('path')
      .attr('d', sankeyLinkHorizontal() as any)
      .style('stroke', '#ccc')
      .style('stroke-opacity', 0.5)
      .style('stroke-width', (d: any) => Math.max(1, d.width));

    // Draw nodes
    const node = g
      .append('g')
      .selectAll('rect')
      .data(nodes)
      .enter()
      .append('rect')
      .attr('x', (d: any) => d.x0)
      .attr('y', (d: any) => d.y0)
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('height', (d: any) => d.y1 - d.y0)
      .style('fill', '#69b3a2')
      .style('stroke', '#555');

    // Add node labels
    g.append('g')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .attr('x', (d: any) => (d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6))
      .attr('y', (d: any) => (d.y1 + d.y0) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d: any) => (d.x0 < width / 2 ? 'start' : 'end'))
      .style('font-size', '12px')
      .text((d: any) => d.name);

    this.renderTitle();
    this.renderSubtitle();
  }

  private getSampleSankeyData(): any {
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
  }
}
