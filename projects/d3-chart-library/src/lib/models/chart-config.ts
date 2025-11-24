// Base configuration models for all charts

export interface TitleConfig {
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  align?: 'start' | 'middle' | 'end';
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  borderEnabled?: boolean;
  borderColor?: string;
  borderWidth?: number;
}

export interface SubtitleConfig extends TitleConfig {
  // Inherits from TitleConfig
}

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
  count: number;
  color: string;
  opacity: number;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  animationEnabled: boolean;
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
}

export interface BackgroundConfig {
  enabled: boolean;
  color: string;
  transparency: number;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

export interface ChartOptions {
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

export interface DataPoint {
  x?: any;
  y?: number;
  value?: number;
  label?: string;
  [key: string]: any;
}
