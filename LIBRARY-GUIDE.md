# D3 Chart Library - Examples & Guide

Quick reference for all available charts with example data and configurations.

## Quick Start

```typescript
import { D3ChartFactory, ChartOptions } from "@d3-chart-lib";

const container = document.getElementById("chart");
const options: ChartOptions = {
  width: 800,
  height: 400,
  tooltip: { enabled: true },
};

const factory = new D3ChartFactory(container, options);
const data = [
  /* ... */
];
factory.render("pie", data);
```

## Available Charts

### 1. PIE CHART

```typescript
const data = [
  { label: "Product A", value: 30 },
  { label: "Product B", value: 25 },
  { label: "Product C", value: 45 },
];
factory.render("pie", data);
```

### 2. DONUT CHART

```typescript
const data = [
  { label: "Desktop", value: 60 },
  { label: "Mobile", value: 30 },
  { label: "Tablet", value: 10 },
];
factory.render("donut", data);
```

### 3. COLUMN CHART

```typescript
const data = [
  { label: "Jan", value: 65 },
  { label: "Feb", value: 59 },
  { label: "Mar", value: 80 },
  { label: "Apr", value: 81 },
];
factory.render("column", data);
```

### 4. BAR CHART

```typescript
const data = [
  { label: "Department A", value: 120 },
  { label: "Department B", value: 150 },
  { label: "Department C", value: 90 },
];
factory.render("bar", data);
```

### 5. AREA CHART

```typescript
const data = [
  { x: 0, y: 30 },
  { x: 1, y: 50 },
  { x: 2, y: 45 },
  { x: 3, y: 60 },
];
factory.render("area", data);
```

### 6. TREEMAP

```typescript
const data = [
  { name: "Tech", value: 200 },
  { name: "Healthcare", value: 150 },
  { name: "Finance", value: 100 },
  { name: "Retail", value: 80 },
];
factory.render("treemap", data);
```

### 7. SUNBURST

```typescript
const data = {
  name: "Sales",
  children: [
    { name: "Product A", value: 50 },
    { name: "Product B", value: 30 },
    {
      name: "Product C",
      children: [
        { name: "C1", value: 20 },
        { name: "C2", value: 10 },
      ],
    },
  ],
};
factory.render("sunburst", data);
```

### 8. FUNNEL CHART

```typescript
const data = [
  { label: "Visitors", value: 100 },
  { label: "Leads", value: 75 },
  { label: "Qualified", value: 50 },
  { label: "Customers", value: 25 },
];
factory.render("funnel", data);
```

### 9. WATERFALL CHART

```typescript
const data = [
  { label: "Start", value: 100 },
  { label: "Sales", value: 50 },
  { label: "Expenses", value: -20 },
  { label: "Profit", value: 30 },
];
factory.render("waterfall", data);
```

### 10. PARETO CHART

```typescript
const data = [
  { label: "Issue A", value: 40 },
  { label: "Issue B", value: 20 },
  { label: "Issue C", value: 15 },
  { label: "Issue D", value: 10 },
  { label: "Other", value: 15 },
];
factory.render("pareto", data);
```

### 11. HISTOGRAM

```typescript
const data = [12, 20, 21, 25, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50];
factory.render("histogram", data);
```

### 12. SCATTER PLOT

```typescript
const data = [
  { x: 10, y: 20 },
  { x: 15, y: 35 },
  { x: 20, y: 25 },
  { x: 25, y: 40 },
];
factory.render("scatter", data);
```

### 13. BUBBLE CHART

```typescript
const data = [
  { x: 10, y: 20, size: 100 },
  { x: 15, y: 35, size: 150 },
  { x: 20, y: 25, size: 80 },
];
factory.render("bubble", data);
```

## Advanced Configuration Examples

### Example 1: Sales Dashboard

```typescript
const options: ChartOptions = {
  width: 1000,
  height: 500,
  margin: { top: 60, right: 120, bottom: 60, left: 80 },
  title: {
    text: "Q4 Sales Performance",
    fontSize: 24,
    fontFamily: "Segoe UI",
    color: "#1a1a1a",
    bold: true,
    borderEnabled: true,
    borderColor: "#007bff",
    borderWidth: 2,
  },
  subtitle: {
    text: "Year-over-year comparison",
    fontSize: 14,
    fontFamily: "Segoe UI",
    color: "#666",
  },
  tooltip: {
    enabled: true,
    fontFamily: "Segoe UI",
    fontSize: 13,
    color: "#ffffff",
    bgColor: "#333333",
    bgEnabled: true,
    borderEnabled: true,
    borderColor: "#555555",
    borderWidth: 1,
    decimalPlaces: 2,
    displayUnit: "$",
  },
  dataLabels: {
    enabled: true,
    fontFamily: "Segoe UI",
    fontSize: 11,
    color: "#000000",
    bold: true,
    italic: false,
    underline: false,
  },
  legend: {
    enabled: true,
    fontFamily: "Segoe UI",
    fontSize: 12,
    color: "#333333",
    borderEnabled: true,
    borderColor: "#cccccc",
    borderWidth: 1,
  },
  highlight: {
    enabled: true,
    condition: "top",
    count: 3,
    color: "#ff6b6b",
    opacity: 85,
    borderEnabled: true,
    borderColor: "#ff0000",
    borderWidth: 2,
    animationEnabled: true,
  },
  dataColors: {
    enabled: true,
    colors: ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"],
  },
  plotArea: {
    enabled: true,
    percent: 95,
  },
};

const factory = new D3ChartFactory(container, options);
factory.render("column", salesData);
```

### Example 2: Highlighting Top Items

```typescript
const options: ChartOptions = {
  width: 800,
  height: 400,
  highlight: {
    enabled: true,
    condition: "top",
    count: 3, // Highlight top 3 items
    color: "#ff6b6b",
    opacity: 90,
    borderEnabled: true,
    borderColor: "#ff0000",
    borderWidth: 3,
    animationEnabled: true,
    strokeEnabled: true,
    strokeColor: "#ffffff",
    strokeWidth: 2,
  },
};

factory.render("bar", data);
```

### Example 3: Percentage-Based Highlighting

```typescript
const options: ChartOptions = {
  width: 800,
  height: 400,
  highlight: {
    enabled: true,
    condition: "above",
    value: 50, // Highlight values > 50
    color: "#28a745",
    opacity: 80,
    animationEnabled: true,
  },
};

factory.render("pie", data);
```

## Chart Family Reference

### Angular/Radial Charts (Pie-Based)

- Use for: Part-to-whole relationships
- Best for: 2-7 categories max
- Memory efficient: Yes

```typescript
// Pie & Donut share same base class
const pieData = [{ label: "A", value: 100 }];
```

### Cartesian Charts (Coordinate-Based)

- Use for: Comparisons and trends
- Best for: Sequential data
- Varieties: Column, Bar, Area

```typescript
// All use band/linear scales
const cartesianData = [{ label: "Month", value: 100 }];
```

### Hierarchical Charts

- Use for: Part-to-whole with hierarchy
- Best for: Tree structures
- Varieties: Treemap, Sunburst

```typescript
const hierarchicalData = {
  name: 'root',
  children: [...]
};
```

### Progressive Charts

- Use for: Flow and change visualization
- Best for: Process/funnel data
- Varieties: Funnel, Waterfall, Pareto

```typescript
const progressiveData = [{ label: "Stage", value: 100 }];
```

### Statistical Charts

- Use for: Distributions and relationships
- Best for: Scatter/bubble analysis
- Varieties: Histogram, Scatter, Bubble

```typescript
const statisticalData = [{ x: 10, y: 20, size: 50 }];
```

## Performance Tips

1. **Large Datasets**

   - Use Histogram or Treemap
   - Reduce number of data labels
   - Disable animations

2. **Many Categories**

   - Use Treemap or Sunburst
   - Avoid Pie (max 7 items)

3. **Real-time Updates**

   - Keep factory instance
   - Only call `render()` with new data
   - Avoid full re-creation

4. **Mobile/Responsive**
   - Set responsive width/height
   - Use `plotArea` for margins
   - Reduce font sizes

## Troubleshooting

### Chart Not Rendering

```typescript
// Check container exists and has dimensions
const container = document.getElementById("chart");
console.assert(container, "Container not found");
console.assert(container.offsetWidth > 0, "Container has no width");
```

### Memory Leaks

```typescript
// Always cleanup in ngOnDestroy
ngOnDestroy() {
  factory.destroy();
}
```

### Data Not Showing

```typescript
// Verify data format matches chart type
// Pie/Column: [{ label, value }]
// Scatter: [{ x, y }]
// Hierarchical: { name, children }
```

## Utilities

### Get Available Charts

```typescript
import { getAvailableCharts, ChartFamilies } from "@d3-chart-lib";

console.log(getAvailableCharts());
// ['pie', 'donut', 'column', 'bar', 'area', ...]

console.log(ChartFamilies.CARTESIAN_CHARTS);
// ['column', 'bar', 'area']
```

### Get Chart Family

```typescript
const chartType = "column";
if (ChartFamilies.CARTESIAN_CHARTS.includes(chartType)) {
  console.log("Cartesian chart detected");
}
```

---

For more information, see the main README.md or check the library source code!
