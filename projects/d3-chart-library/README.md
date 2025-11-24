# D3 Chart Library - Reusable Angular/D3 Library

A professional, modular D3 visualization library organized by chart families for maximum code reusability. Built with Angular and TypeScript.

## 📦 Architecture

The library is organized into **5 chart families**, each with a base class that handles common functionality:

### Chart Families

#### 1. **Pie-Based Charts** (`BasePieChart`)

- `PieChart` - Standard pie chart
- `DonutChart` - Donut chart (pie with inner radius)

#### 2. **Cartesian Charts** (`BaseCartesianChart`)

- `ColumnChart` - Vertical column chart
- `BarChart` - Horizontal bar chart
- `AreaChart` - Area chart with line

#### 3. **Hierarchical Charts** (`BaseHierarchicalChart`)

- `TreemapChart` - Treemap visualization
- `SunburstChart` - Sunburst/radial partition chart

#### 4. **Progressive Charts** (`BaseProgressiveChart`)

- `FunnelChart` - Funnel/progressive flow chart
- `WaterfallChart` - Waterfall chart showing cumulative changes
- `ParetoChart` - Pareto/80-20 analysis chart

#### 5. **Statistical Charts** (`BaseStatisticalChart`)

- `HistogramChart` - Distribution histogram
- `ScatterPlotChart` - Scatter plot
- `BubbleChart` - Bubble chart (scatter with size dimension)

## 🎯 Key Features

### Core Features

- ✅ **Font Styling** - Customizable fonts, sizes, colors, weights, styles
- ✅ **Tooltips** - Rich, formatted tooltips with custom styling
- ✅ **Data Labels** - Configurable labels on data elements
- ✅ **Legends** - Auto-generated legends with styling
- ✅ **Color Schemes** - Custom or default D3 color schemes
- ✅ **Highlighting** - Smart highlighting based on conditions (top/bottom/above/below)
- ✅ **Animations** - Smooth transitions and animations
- ✅ **Responsive** - Plot area sizing and responsive layout

## 🚀 Installation & Setup

### Step 1: Import the Library

```typescript
import { D3ChartFactory, ChartOptions, ChartFamilies } from "@d3-chart-lib";
```

### Step 2: Create Chart Container

```html
<div #chartContainer class="chart-container"></div>
```

### Step 3: Initialize and Render

```typescript
import { Component, ViewChild, ElementRef } from "@angular/core";
import { D3ChartFactory, ChartOptions } from "@d3-chart-lib";

@Component({
  selector: "app-dashboard",
  template: `<div #chartContainer class="chart-container"></div>`,
})
export class DashboardComponent {
  @ViewChild("chartContainer") chartContainer!: ElementRef;

  ngOnInit() {
    const options: ChartOptions = {
      width: 800,
      height: 400,
      title: {
        text: "Sales Dashboard",
        fontSize: 20,
        fontFamily: "Arial",
        color: "#333",
        bold: true,
      },
      tooltip: {
        enabled: true,
        fontFamily: "Arial",
        fontSize: 12,
        color: "#fff",
        bgColor: "#333",
        bgEnabled: true,
        borderEnabled: true,
        borderColor: "#ccc",
        borderWidth: 1,
        decimalPlaces: 2,
        displayUnit: "$",
      },
      dataLabels: {
        enabled: true,
        fontFamily: "Arial",
        fontSize: 12,
        color: "#000",
        bold: false,
        italic: false,
        underline: false,
      },
      legend: {
        enabled: true,
        fontFamily: "Arial",
        fontSize: 12,
        color: "#000",
        bold: false,
        italic: false,
        underline: false,
        borderEnabled: false,
        borderColor: "#000",
        borderWidth: 1,
      },
      highlight: {
        enabled: true,
        condition: "top",
        count: 3,
        color: "#ff6b6b",
        opacity: 80,
        borderEnabled: true,
        borderColor: "#ff0000",
        borderWidth: 2,
        animationEnabled: true,
        strokeEnabled: true,
        strokeColor: "#fff",
        strokeWidth: 1,
      },
      dataColors: {
        enabled: true,
        colors: ["#1f77b4", "#ff7f0e", "#2ca02c"],
      },
      plotArea: {
        enabled: true,
        percent: 100,
      },
    };

    const factory = new D3ChartFactory(this.chartContainer.nativeElement, options);

    const data = [
      { label: "Q1", value: 100 },
      { label: "Q2", value: 150 },
      { label: "Q3", value: 120 },
      { label: "Q4", value: 200 },
    ];

    factory.render("column", data);
  }
}
```

## 📊 Data Format

### Simple Format (for most charts)

```typescript
[
  { label: "Category A", value: 100 },
  { label: "Category B", value: 200 },
  { label: "Category C", value: 150 },
];
```

### XY Format (for scatter/area charts)

```typescript
[
  { x: 0, y: 30 },
  { x: 1, y: 80 },
  { x: 2, y: 45 },
];
```

### Hierarchical Format (for treemap/sunburst)

```typescript
{
  name: 'root',
  children: [
    { name: 'A', value: 10 },
    { name: 'B', value: 20 },
    {
      name: 'C',
      children: [
        { name: 'C1', value: 15 },
        { name: 'C2', value: 5 }
      ]
    }
  ]
}
```

## 🎨 Configuration Options

### ChartOptions Interface

```typescript
interface ChartOptions {
  width: number;
  height: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  title?: TitleConfig;
  subtitle?: SubtitleConfig;
  legend?: LegendConfig;
  tooltip?: TooltipConfig;
  dataLabels?: DataLabelsConfig;
  highlight?: HighlightConfig;
  background?: BackgroundConfig;
  plotArea?: { enabled: boolean; percent: number };
  dataColors?: { enabled: boolean; colors: string[] };
}
```

### Text Styling (Title, Subtitle, Legend, DataLabels, Tooltip)

```typescript
interface TextConfig {
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  borderEnabled?: boolean;
  borderColor?: string;
  borderWidth?: number;
}
```

### Highlighting Configuration

```typescript
interface HighlightConfig {
  enabled: boolean;
  condition: "above" | "below" | "equal" | "top" | "bottom";
  value: number; // for above/below/equal
  count: number; // for top/bottom (e.g., top 3)
  color: string;
  opacity: number; // 0-100
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  animationEnabled: boolean;
}
```

## 📝 Example Usage by Chart Type

### Column Chart

```typescript
const data = [
  { label: "Jan", value: 30 },
  { label: "Feb", value: 50 },
  { label: "Mar", value: 70 },
];
factory.render("column", data);
```

### Pie Chart

```typescript
const data = [
  { label: "Sales", value: 40 },
  { label: "Marketing", value: 30 },
  { label: "Operations", value: 30 },
];
factory.render("pie", data);
```

### Treemap

```typescript
const data = [
  { name: "Desktop", value: 100 },
  { name: "Mobile", value: 80 },
  { name: "Tablet", value: 40 },
];
factory.render("treemap", data);
```

### Waterfall

```typescript
const data = [
  { label: "Start", value: 100 },
  { label: "Revenue", value: 50 },
  { label: "Costs", value: -30 },
  { label: "End", value: 120 },
];
factory.render("waterfall", data);
```

### Scatter Plot

```typescript
const data = [
  { x: 10, y: 20 },
  { x: 15, y: 30 },
  { x: 20, y: 25 },
];
factory.render("scatter", data);
```

## 🔄 Dynamic Updates

```typescript
const factory = new D3ChartFactory(container, options);

// Render initial chart
factory.render('column', data1);

// Update options
factory.updateOptions({
  title: { text: 'Updated Title', ... }
});

// Re-render with new data
factory.render('column', data2);
```

## 🏗️ Extending the Library

### Create a Custom Chart

```typescript
import { BaseCartesianChart } from "@d3-chart-lib";

export class CustomLineChart extends BaseCartesianChart {
  render(data: any[]): void {
    // Custom implementation
    this.initChart();
    this.renderTitle();
    this.renderSubtitle();

    // Your D3 code here
  }
}
```

### Register in Factory

Update the `D3ChartFactory.createChart()` method to include your custom chart.

## 📚 Directory Structure

```
projects/d3-chart-library/src/
├── lib/
│   ├── chart-families/
│   │   ├── pie-chart.family.ts
│   │   ├── cartesian-chart.family.ts
│   │   ├── hierarchical-chart.family.ts
│   │   ├── progressive-chart.family.ts
│   │   └── statistical-chart.family.ts
│   ├── core/
│   │   └── base-chart.ts          # Base class for all charts
│   ├── models/
│   │   └── chart-config.ts        # All interfaces
│   └── d3-chart-factory.ts        # Main factory
└── public-api.ts
```

## 💡 Best Practices

1. **Reuse Base Classes** - Extend appropriate base class for new charts
2. **Share Configurations** - Use ChartOptions to maintain consistent styling
3. **Organize by Family** - Group related charts together
4. **Type Safety** - Use TypeScript interfaces for data and options
5. **Memory Management** - Call `factory.destroy()` on component destroy

## 🔧 Build & Package

```bash
ng build d3-chart-library
npm publish dist/d3-chart-library
```

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please follow the family-based organization pattern when adding new charts.

## 📞 Support

For issues or questions, please refer to the chart families documentation or check example implementations.
