# Migration Guide: Using D3-Chart-Library in Your Project

This guide shows how to migrate your existing D3 code in `work-area.component.ts` to use the new reusable D3 Chart Library.

## 📦 Installation

### Step 1: Import the Library

```typescript
import { D3ChartFactory, ChartOptions, ChartType, getAvailableCharts, ChartFamilies } from "@d3-chart-lib";
```

### Step 2: Include in Module

```typescript
// Already available as library exports
```

## 🔄 Before & After

### BEFORE (Current code)

```typescript
// work-area.component.ts
export class WorkAreaComponent implements OnInit, OnDestroy {
  private renderChart(type: string) {
    // 2000+ lines of chart-specific D3 code
    if (type === "pie") {
      this.renderPieChart(svg, width, height, plotMultiplier);
    } else if (type === "column") {
      this.renderColumnChart(svg, width, height, plotMultiplier);
    } else if (type === "donut") {
      this.renderDonutChart(svg, width, height, plotMultiplier);
    }
    // ... 20+ more chart types
  }

  private renderPieChart(svg: any, width: number, height: number, plotMultiplier: number) {
    // ~150 lines of pie-specific code
  }

  private renderColumnChart(svg: any, width: number, height: number, plotMultiplier: number) {
    // ~200 lines of column-specific code
  }
  // ... repeated for each chart type
}
```

### AFTER (Using the library)

```typescript
// work-area.component.ts
import { D3ChartFactory, ChartOptions } from '@d3-chart-lib';

export class WorkAreaComponent implements OnInit, OnDestroy {
  private chartFactory!: D3ChartFactory;
  private chartOptions!: ChartOptions;

  ngOnInit(): void {
    // Setup options once
    this.chartOptions = this.buildChartOptions();

    // Subscribe to chart type changes
    this.sub = this.chartService.chartType$.subscribe(type => {
      if (type) this.renderChart(type);
    });
  }

  private buildChartOptions(): ChartOptions {
    return {
      width: 400,
      height: 350,
      title: this.chartTitle ? { text: this.chartTitle.text, ... } : undefined,
      tooltip: { enabled: this.tooltipConfig?.enabled, ... },
      dataLabels: { enabled: this.dataLabelsConfig?.enabled, ... },
      legend: { enabled: this.legendEnabled, ... },
      highlight: { enabled: this.highlightConfig?.enabled, ... }
    };
  }

  private renderChart(type: string) {
    // Update factory options
    this.chartFactory.updateOptions(this.chartOptions);

    // Render with one line!
    this.chartFactory.render(type as ChartType, this.getChartData(type));
  }

  ngOnDestroy(): void {
    this.chartFactory?.destroy();
  }
}
```

## 🎯 Step-by-Step Migration

### Step 1: Remove Old Render Methods

Delete all these methods from `work-area.component.ts`:

```typescript
-renderPieChart() - renderColumnChart() - renderBarChart() - renderDonutChart() - renderSunburstChart() - renderTreemapChart() - renderFunnelChart() - renderAreaChart() - renderHistogramChart() - renderParetoChart() - renderWaterfallChart() - renderBulletChart() - renderBubbleChart() - renderSolidGaugeChart() - renderSankeyChart() - renderBoxPlotChart() - renderScatterPlotChart() - renderWordCloud() - renderCombinationChart() - renderStackedColumnChart();
```

### Step 2: Replace with Factory

**Before:**

```typescript
private renderChart(type: string) {
  this.clearChart();
  const svg = d3.select(this.chartContainer.nativeElement)
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  if (type === 'pie') {
    this.renderPieChart(svg, width, height, plotMultiplier);
  } else if (type === 'column') {
    this.renderColumnChart(svg, width, height, plotMultiplier);
  }
  // ... more conditions
}
```

**After:**

```typescript
private renderChart(type: string) {
  if (!this.chartFactory) {
    this.chartFactory = new D3ChartFactory(
      this.chartContainer.nativeElement,
      this.chartOptions
    );
  }

  // Update options and render
  this.chartFactory.updateOptions(this.chartOptions);
  this.chartFactory.render(type as ChartType, this.getChartData(type));
}

private getChartData(type: string): any[] {
  // Format data based on chart type
  // This is your existing data transformation logic
  const data = [...];  // Your chart data
  return data;
}
```

### Step 3: Simplify Configuration Subscriptions

**Before:**

```typescript
this.titleSub = this.chartService.chartTitle$.subscribe((title) => {
  this.chartTitle = title;
  if (this.chartType) this.renderChart(this.chartType);
});

this.subtitleSub = this.chartService.chartSubtitle$.subscribe((subtitle) => {
  this.chartsubTitle = subtitle;
  if (this.chartType) this.renderChart(this.chartType);
});

this.dataLabelsSub = this.chartService.dataLabelsConfig$.subscribe((config) => {
  this.dataLabelsConfig = config;
  if (this.chartType) this.renderChart(this.chartType);
});
// ... many more subscriptions
```

**After:**

```typescript
// Watch for ANY configuration change
combineLatest([this.chartService.chartTitle$, this.chartService.chartSubtitle$, this.chartService.dataLabelsConfig$, this.chartService.legendConfig$, this.chartService.tooltipConfig$, this.chartService.highlightConfig$, this.chartService.dataColors$]).subscribe(() => {
  if (this.chartType) {
    this.chartOptions = this.buildChartOptions();
    this.renderChart(this.chartType);
  }
});
```

### Step 4: Update ngOnDestroy

**Before:**

```typescript
ngOnDestroy(): void {
  if (this.tooltip) {
    this.tooltip.remove();
  }
  this.sub?.unsubscribe();
  this.titleSub?.unsubscribe();
  this.titleEnabledSub?.unsubscribe();
  // ... 20+ unsubscribe calls
}
```

**After:**

```typescript
ngOnDestroy(): void {
  this.chartFactory?.destroy();  // Cleanup everything!
  this.subscriptions.unsubscribe();
}
```

## 📊 Data Mapping Examples

### Pie/Donut Chart

```typescript
// Your existing data
const rawData = [10, 20, 30, 40];
const labels = ["A", "B", "C", "D"];

// Map to library format
const chartData = rawData.map((value, i) => ({
  label: labels[i],
  value: value,
}));
```

### Column/Bar Chart

```typescript
// Your existing data
const data = [30, 80, 45, 60, 20, 90, 50];
const labels = ["Cat 1", "Cat 2", "Cat 3", ...];

// Map to library format
const chartData = data.map((value, i) => ({
  label: labels[i],
  value: value
}));
```

### Area Chart

```typescript
// Your existing data
const data = [
  { x: 0, y: 30 },
  { x: 1, y: 80 },
  // ...
];

// Already in correct format!
const chartData = data;
```

### Treemap

```typescript
// Format hierarchical data
const chartData = [
  { name: "Item A", value: 100 },
  { name: "Item B", value: 80 },
  { name: "Item C", value: 60 },
];
```

### Sunburst

```typescript
// Format hierarchical with nesting
const chartData = {
  name: "root",
  children: [
    { name: "A", value: 10 },
    { name: "B", value: 20 },
    {
      name: "C",
      children: [
        { name: "C1", value: 15 },
        { name: "C2", value: 5 },
      ],
    },
  ],
};
```

## 🚀 Code Reduction Example

### Original Code Size

```
work-area.component.ts: ~3400 lines
- Chart rendering methods: ~2500 lines
- Subscriptions: ~150 lines
- Utility methods: ~250 lines
- Component logic: ~500 lines
```

### New Code Size

```
work-area.component.ts: ~500 lines
- Factory initialization: ~50 lines
- Subscriptions: ~50 lines
- Data formatting: ~100 lines
- Component logic: ~300 lines

d3-chart-library: ~1800 lines (separate, reusable package)
```

### Total Savings

- **Removed from component: 85% of code** (2900 lines)
- **Reusable library created: 1800 lines** (benefits all projects)
- **Net savings for this project: 1100 lines of maintenance code**

## 🎨 Configuration Migration

### Tooltip Configuration

```typescript
// Move from multiple variables
this.tooltipConfig?: any = null;
this.tooltipSub!: Subscription;
this.applyTooltipStyles() { ... }

// To single ChartOptions property
tooltipConfig: {
  enabled: boolean,
  fontFamily: string,
  fontSize: number,
  // ... all properties
}
```

### Highlight Configuration

```typescript
// Move from
this.highlightConfig: any = null;
shouldHighlight() { /* logic */ }
getHighlightStyles() { /* logic */ }

// To library methods (automatically handled)
```

## 📝 Complete Refactored Component Example

```typescript
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { D3ChartFactory, ChartOptions, ChartType } from "@d3-chart-lib";
import { combineLatest, Subscription } from "rxjs";
import { ChartService } from "../../service/chart.service";
import { TitleConfig } from "src/app/models/title-config";
import { SubtitleConfig } from "src/app/models/subtitle-config";

@Component({
  selector: "app-work-area",
  template: `<div #chart class="chart-container"></div>`,
  styleUrls: ["./work-area.component.scss"],
})
export class WorkAreaComponent implements OnInit, OnDestroy {
  @ViewChild("chart", { static: true }) chartContainer!: ElementRef;

  private chartFactory!: D3ChartFactory;
  private chartType: string | null = null;
  private subscriptions: Subscription = new Subscription();

  // State variables
  private chartTitle: TitleConfig | null = null;
  private chartSubtitle: SubtitleConfig | null = null;
  private tooltipConfig: any = null;
  private highlightConfig: any = null;
  private dataLabelsConfig: any = null;
  private legendConfig: any = null;
  private dataColors: string[] = [];
  private dataColorsEnabled = false;
  private legendEnabled = true;

  constructor(private chartService: ChartService) {}

  ngOnInit(): void {
    // Single subscription for chart type
    const chartTypeSub = this.chartService.chartType$.subscribe((type) => {
      this.chartType = type;
      if (type) this.renderChart(type);
    });
    this.subscriptions.add(chartTypeSub);

    // Single subscription for all configurations
    const configSub = combineLatest([this.chartService.chartTitle$, this.chartService.chartSubtitle$, this.chartService.tooltipConfig$, this.chartService.highlightConfig$, this.chartService.dataLabelsConfig$, this.chartService.legendConfig$, this.chartService.dataColors$, this.chartService.dataColorsEnabled$, this.chartService.legendEnabled$]).subscribe(([title, subtitle, tooltip, highlight, labels, legend, colors, colorsEnabled, legendEnabled]) => {
      this.chartTitle = title;
      this.chartSubtitle = subtitle;
      this.tooltipConfig = tooltip;
      this.highlightConfig = highlight;
      this.dataLabelsConfig = labels;
      this.legendConfig = legend;
      this.dataColors = colors;
      this.dataColorsEnabled = colorsEnabled;
      this.legendEnabled = legendEnabled;

      if (this.chartType) this.renderChart(this.chartType);
    });
    this.subscriptions.add(configSub);
  }

  ngOnDestroy(): void {
    this.chartFactory?.destroy();
    this.subscriptions.unsubscribe();
  }

  private buildChartOptions(): ChartOptions {
    return {
      width: 400,
      height: 350,
      title: this.chartTitle
        ? {
            text: this.chartTitle.text,
            fontSize: this.chartTitle.fontSize,
            fontFamily: this.chartTitle.fontFamily,
            color: this.chartTitle.color,
            bold: this.chartTitle.bold,
            italic: this.chartTitle.italic,
            underline: this.chartTitle.underline,
            borderEnabled: this.chartTitle.borderEnabled,
            borderColor: this.chartTitle.borderColor,
            borderWidth: this.chartTitle.borderWidth,
          }
        : undefined,
      subtitle: this.chartSubtitle
        ? {
            /* similar */
          }
        : undefined,
      tooltip: this.tooltipConfig,
      dataLabels: this.dataLabelsConfig,
      legend: this.legendConfig ? { ...this.legendConfig, enabled: this.legendEnabled } : undefined,
      highlight: this.highlightConfig,
      dataColors: {
        enabled: this.dataColorsEnabled,
        colors: this.dataColors,
      },
    };
  }

  private renderChart(type: string) {
    if (!this.chartFactory) {
      const options = this.buildChartOptions();
      this.chartFactory = new D3ChartFactory(this.chartContainer.nativeElement, options);
    } else {
      this.chartFactory.updateOptions(this.buildChartOptions());
    }

    const data = this.getChartData(type);
    this.chartFactory.render(type as ChartType, data);
  }

  private getChartData(type: string): any[] {
    // Your existing data mapping logic here
    // Return data in appropriate format for the chart type
    switch (type) {
      case "pie":
      case "donut":
        return [
          { label: "A", value: 10 },
          { label: "B", value: 20 },
        ];
      case "column":
      case "bar":
        return [
          { label: "Q1", value: 100 },
          { label: "Q2", value: 150 },
        ];
      case "area":
        return [
          { x: 0, y: 30 },
          { x: 1, y: 80 },
        ];
      default:
        return [];
    }
  }
}
```

## ✅ Migration Checklist

- [ ] Import D3ChartFactory and types
- [ ] Delete all `renderXxxChart()` methods
- [ ] Replace rendering logic with factory
- [ ] Create `buildChartOptions()` method
- [ ] Create `getChartData()` method
- [ ] Update subscriptions to use combineLatest
- [ ] Update ngOnDestroy to call factory.destroy()
- [ ] Test all chart types
- [ ] Remove old D3 subscriptions
- [ ] Verify tooltip works
- [ ] Verify highlighting works
- [ ] Verify legends render correctly

## 📞 Need Help?

Refer to:

1. `README.md` - Library documentation
2. `LIBRARY-GUIDE.md` - Chart examples
3. `LIBRARY-ARCHITECTURE.md` - Design patterns
4. Source code in `projects/d3-chart-library/`

---

Happy migrating! Your component will be cleaner, smaller, and more maintainable. 🚀
