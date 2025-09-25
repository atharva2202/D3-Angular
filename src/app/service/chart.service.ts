import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { TitleConfig } from "../models/title-config";
import { SubtitleConfig } from "../models/subtitle-config";

export interface DataLabelsConfig {
  enabled: boolean;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

export interface LegendConfig {
  enabled: boolean;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

export interface BackgroundConfig {
  enabled: boolean;
  color: string;
  transparency: number; // 0 to 100 %
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

export interface TooltipConfig {
  enabled: boolean;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  bgColor: string;
  bgEnabled: boolean;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  decimalPlaces: number;
  displayUnit: string;
}

export interface HighlightConfig {
  enabled: boolean;
  condition: 'above' | 'below' | 'equal' | 'top' | 'bottom';
  value: number;
  count: number; // for top/bottom N items
  color: string;
  opacity: number; // 0-100 percentage
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  animationEnabled: boolean;
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
}


@Injectable({ providedIn: 'root' })
export class ChartService {
  private chartTypeSubject = new BehaviorSubject<string | null>(null);
  chartType$ = this.chartTypeSubject.asObservable();

  private chartTitleSubject = new BehaviorSubject<TitleConfig | null>(null);
  chartTitle$ = this.chartTitleSubject.asObservable();

  private chartSubtitleSubject = new BehaviorSubject<SubtitleConfig | null>(null);
  chartSubtitle$ = this.chartSubtitleSubject.asObservable();

  private chartDataLabelSubject = new BehaviorSubject<string | null>(null);
  chartDataLabel$ = this.chartDataLabelSubject.asObservable()

  private LegendSubject = new BehaviorSubject<string | null>(null);
  chartLegend$ = this.LegendSubject.asObservable()

  private titleEnabledSubject = new BehaviorSubject<boolean>(false);
  titleEnabled$ = this.titleEnabledSubject.asObservable();

  private subtitleEnabledSubject = new BehaviorSubject<boolean>(false);
  subtitleEnabled$ = this.subtitleEnabledSubject.asObservable();

  private dataLabelsEnabledSubject = new BehaviorSubject<boolean>(false);
  dataLabelsEnabled$ = this.dataLabelsEnabledSubject.asObservable();

  private legendEnabledSubject = new BehaviorSubject<boolean>(false);
  legendEnabled$ = this.legendEnabledSubject.asObservable();

  private tooltipConfigSubject = new BehaviorSubject<TooltipConfig>({
    enabled: false,
    fontFamily: 'Arial',
    fontSize: 12,
    color: '#ffffff',
    bold: false,
    italic: false,
    underline: false,
    bgColor: '#333333',
    bgEnabled: true,
    borderEnabled: true,
    borderColor: '#cccccc',
    borderWidth: 1,
    decimalPlaces: 2,
    displayUnit: ''
  });
  tooltipConfig$ = this.tooltipConfigSubject.asObservable();

  private highlightConfigSubject = new BehaviorSubject<HighlightConfig>({
    enabled: false,
    condition: 'above',
    value: 50,
    count: 3,
    color: '#ff6b6b',
    opacity: 80,
    borderEnabled: true,
    borderColor: '#ff0000',
    borderWidth: 2,
    animationEnabled: true,
    strokeEnabled: true,
    strokeColor: '#ffffff',
    strokeWidth: 1
  });
  highlightConfig$ = this.highlightConfigSubject.asObservable();

  private bgColorSubject = new BehaviorSubject<string>('#ffffff');
  bgColor$ = this.bgColorSubject.asObservable();

  private bgColorEnabledSubject = new BehaviorSubject<boolean>(false);
  bgColorEnabled$ = this.bgColorEnabledSubject.asObservable();

  private plotAreaSubject = new BehaviorSubject<number>(100);
  plotArea$ = this.plotAreaSubject.asObservable();

  private plotAreaEnabledSubject = new BehaviorSubject<boolean>(false);
  plotAreaEnabled$ = this.plotAreaEnabledSubject.asObservable();

  private dataColorsEnabledSubject = new BehaviorSubject<boolean>(false);
  dataColorsEnabled$ = this.dataColorsEnabledSubject.asObservable();

  private dataColorsSubject = new BehaviorSubject<string[]>([]);
  dataColors$ = this.dataColorsSubject.asObservable();

    private backgroundConfigSubject = new BehaviorSubject<BackgroundConfig>({
    enabled: false,
    color: '#ffffff',
    transparency: 100,  // fully opaque
    borderEnabled: false,
    borderColor: '#000000',
    borderWidth: 1
  });
  backgroundConfig$ = this.backgroundConfigSubject.asObservable();

  updateBackgroundConfig(config: BackgroundConfig) {
    this.backgroundConfigSubject.next(config);
  }
  private dataLabelsConfigSubject = new BehaviorSubject<any>({
  enabled: false,
  fontFamily: 'Arial',
  fontSize: 12,
  color: '#000000',
  bold: false,
  italic: false,
  underline: false
});


dataLabelsConfig$ = this.dataLabelsConfigSubject.asObservable();

private legendConfigSubject = new BehaviorSubject<LegendConfig>({
    enabled: false,
    fontFamily: 'Arial',
    fontSize: 12,
    color: '#000000',
    bold: false,
    italic: false,
    underline: false,
    borderEnabled: false,
    borderColor: '#000000',
    borderWidth: 1
  });
  legendConfig$ = this.legendConfigSubject.asObservable();

  updateLegendConfig(config: LegendConfig) {
    this.legendConfigSubject.next(config);
  }

  setChartType(type: string) {
    this.chartTypeSubject.next(type);
  }

  setChartTitle(config: TitleConfig) {
    this.chartTitleSubject.next(config);
  }

  setChartSubtitle(config: SubtitleConfig) {
    this.chartSubtitleSubject.next(config);
  }

  setDataLabels(dataLabels: string) {
    this.chartDataLabelSubject.next(dataLabels)
  }

  setDataLabelsConfig(config: DataLabelsConfig) {
  this.dataLabelsConfigSubject.next(config);
}

  getLegend(legend: string) {
    return this.LegendSubject.next(legend)
  }

  setHighlightEnabled(enabled: boolean) {
    const config = { ...this.highlightConfigSubject.value, enabled };
    this.highlightConfigSubject.next(config);
  }

  updateHighlightConfig(config: HighlightConfig) {
    this.highlightConfigSubject.next(config);
  }

  getHighlightConfig(): HighlightConfig {
    return this.highlightConfigSubject.value;
  }

  toggleTitle(enabled: boolean) {
    this.titleEnabledSubject.next(enabled);
  }

  togglesubTitle(enabled: boolean) {
    this.subtitleEnabledSubject.next(enabled);
  }

  toggleDataLabels(enabled: boolean) {
    this.dataLabelsEnabledSubject.next(enabled);
  }

  toggleLegend(enabled: boolean) {
    this.legendEnabledSubject.next(enabled)
  }

  setTooltipEnabled(enabled: boolean) {
    const config = { ...this.tooltipConfigSubject.value, enabled };
    this.tooltipConfigSubject.next(config);
  }


  updateTooltipConfig(config: TooltipConfig) {
    this.tooltipConfigSubject.next(config);
  }

  getTooltipConfig(): TooltipConfig {
    return this.tooltipConfigSubject.value;
  }

  setBgColor(color: string) {
    this.bgColorSubject.next(color);
  }

  toggleBgColor(enabled: boolean) {
    this.bgColorEnabledSubject.next(enabled);
  }

  setPlotArea(percent: number) {
    const clampedPercent = Math.max(10, Math.min(100, percent));
    this.plotAreaSubject.next(clampedPercent);
  }

  togglePlotArea(enabled: boolean) {
    this.plotAreaEnabledSubject.next(enabled);
  }

  toggleDataColors(enabled: boolean) {
    this.dataColorsEnabledSubject.next(enabled);
  }


  setDataColors(colors: string[]) {
    this.dataColorsSubject.next(colors);
  }

  updateDataLabelsEnabled(enabled: boolean) {
  const config = { ...this.dataLabelsConfigSubject.value, enabled };
  this.dataLabelsConfigSubject.next(config);
}

updateDataLabelsConfig(config: any) {
  this.dataLabelsConfigSubject.next(config);
}

formatTooltipValue(value: number, config: TooltipConfig): string {
    let formattedValue = value.toFixed(config.decimalPlaces);
    
    // Apply display unit
    switch (config.displayUnit) {
      case '%':
        return `${formattedValue}%`;
      case '$':
        return `$${formattedValue}`;
      case '€':
        return `€${formattedValue}`;
      case '£':
        return `£${formattedValue}`;
      case '¥':
        return `¥${formattedValue}`;
      case 'K':
        return `${(value / 1000).toFixed(config.decimalPlaces)}K`;
      case 'M':
        return `${(value / 1000000).toFixed(config.decimalPlaces)}M`;
      case 'B':
        return `${(value / 1000000000).toFixed(config.decimalPlaces)}B`;
      case 'units':
        return `${formattedValue} units`;
      default:
        return formattedValue;
    }
  }

  shouldHighlight(value: number, index: number, allValues: number[], config: HighlightConfig): boolean {
    if (!config.enabled) return false;

    switch (config.condition) {
      case 'above':
        return value > config.value;
      case 'below':
        return value < config.value;
      case 'equal':
        return Math.abs(value - config.value) < 0.001; // Handle floating point precision
      case 'top':
        const sortedDesc = [...allValues].sort((a, b) => b - a);
        const topValues = sortedDesc.slice(0, Math.min(config.count, sortedDesc.length));
        return topValues.includes(value);
      case 'bottom':
        const sortedAsc = [...allValues].sort((a, b) => a - b);
        const bottomValues = sortedAsc.slice(0, Math.min(config.count, sortedAsc.length));
        return bottomValues.includes(value);
      default:
        return false;
    }
  }

  // Utility method to get highlight styles
  getHighlightStyles(config: HighlightConfig): { [key: string]: string } {
    const alpha = config.opacity / 100;
    const rgbaColor = this.hexToRgba(config.color, alpha);

    let styles: { [key: string]: string } = {
      'fill': rgbaColor,
      'fill-opacity': alpha.toString()
    };

    if (config.borderEnabled) {
      styles['stroke'] = config.borderColor;
      styles['stroke-width'] = config.borderWidth.toString();
    }

    if (config.strokeEnabled && !config.borderEnabled) {
      styles['stroke'] = config.strokeColor;
      styles['stroke-width'] = config.strokeWidth.toString();
    }

    return styles;
  }

  // Convert hex color to rgba
  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}