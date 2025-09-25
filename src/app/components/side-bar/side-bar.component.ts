import { Component } from '@angular/core';
import { ChartService } from 'src/app/service/chart.service';

@Component({
  selector: 'app-side-bar',
  templateUrl: './side-bar.component.html',
  styleUrls: ['./side-bar.component.scss']
})
export class SideBarComponent {
   bgEnabled = false;
  bgTransparency = 100; // %
  bgBorderEnabled = false;
  bgBorderColor = '#000000';
  bgBorderWidth = 1;
  activeMenu: string | null = null;
  selectedChartType: string | null = null;
  bgColorEnabled = false;
  bgColor = '#ffffff';
  titleEnabled = false;
  subTitleEnabled = false;
  dataLabelsEnabled = false;
  legendEnabled = false;
  plotAreaEnabled = false;
  titleText = '';
  subTitleText = '';
  plotAreaPercent = 100;
  dataColorsEnabled = false;
  dataColors: string[] = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728']; // defaults
  titleFontFamily: string = 'Arial';
  titleColor: string = '#000000';
  titleBold: boolean = false;
  titleItalic: boolean = false;
  titleUnderline: boolean = false;
  titleAlign: 'start' | 'middle' | 'end' = 'middle';
  titleFontSize = 12;
  subTitleFontFamily: string = 'Arial';
  subTitleFontSize: number = 14;
  subTitleColor: string = '#666666';
  subTitleBold: boolean = false;
  subTitleItalic: boolean = false;
  subTitleUnderline: boolean = false;
  subTitleAlign: 'start' | 'middle' | 'end' = 'middle';
  titleBorderEnabled = false;
  titleBorderColor = '#000000';
  titleBorderWidth = 1;
  subTitleBorderEnabled = false;
  subTitleBorderColor = '#000000';
  subTitleBorderWidth = 1;
  dataLabelFontFamily:string='Arial';
  dataLabelFontSize:number=12;
  dataLabelColor:string='#000000';
  dataLabelBold:boolean=false;
  dataLabelItalic:boolean=false;
  dataLabelUnderline:boolean=false;
  legendFontFamily: string = 'Arial';
  legendFontSize: number = 12;
  legendColor: string = '#000000';
  legendBold: boolean = false;
  legendItalic: boolean = false;
  legendUnderline: boolean = false;
  legendBorderEnabled: boolean = false;
  legendBorderColor: string = '#000000';
  legendBorderWidth: number = 1;
  tooltipEnabled = false;
  tooltipFontFamily: string = 'Arial';
  tooltipFontSize: number = 12;
  tooltipColor: string = '#ffffff';
  tooltipBold: boolean = false;
  tooltipItalic: boolean = false;
  tooltipUnderline: boolean = false;
  tooltipBgColor: string = '#333333';
  tooltipBgEnabled: boolean = true;
  tooltipBorderEnabled: boolean = true;
  tooltipBorderColor: string = '#cccccc';
  tooltipBorderWidth: number = 1;
  tooltipDecimalPlaces: number = 2;
  tooltipDisplayUnit: string = '';
  highlightEnabled = false;
  highlightCondition: 'above' | 'below' | 'equal' | 'top' | 'bottom' = 'above';
  highlightValue: number = 50;
  highlightCount: number = 3; // For top/bottom N items
  highlightColor: string = '#ff6b6b';
  highlightOpacity: number = 80; // percentage
  highlightBorderEnabled: boolean = true;
  highlightBorderColor: string = '#ff0000';
  highlightBorderWidth: number = 2;
  highlightAnimationEnabled: boolean = true;
  highlightStrokeEnabled: boolean = true;
  highlightStrokeColor: string = '#ffffff';
  highlightStrokeWidth: number = 1;



  constructor(private chartService: ChartService) { }

  toggleMenu(menu: string) {
    this.activeMenu = this.activeMenu === menu ? null : menu;
  }

  selectChart(type: string) {
    this.selectedChartType = type;
    this.chartService.setChartType(type);
  }

  onToggleTitle() {
    this.chartService.toggleTitle(this.titleEnabled);
  }

  onToggleHighlight() {
    this.chartService.setHighlightEnabled(this.highlightEnabled);
  }

  onHighlightConditionChange() {
    this.applyHighlightConfig();
  }

  onToggleSubtitle() {
    this.chartService.togglesubTitle(this.subTitleEnabled);
  }

  toggleTooltip(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.chartService.setTooltipEnabled(checked);
  }

  onToggleDataLabels() {
  this.chartService.updateDataLabelsEnabled(this.dataLabelsEnabled);
}

onToggleDataLabelBold(){
  this.dataLabelBold = !this.dataLabelBold
}

onToggleDataLabelUnderline(){
  this.dataLabelUnderline = !this.dataLabelUnderline
}

onToggleDataLabelItalic(){
  this.dataLabelItalic= !this.dataLabelItalic
}

onToggleTooltip() {
    this.chartService.setTooltipEnabled(this.tooltipEnabled);
  }

  onToggleTooltipBold() {
    this.tooltipBold = !this.tooltipBold;
  }

  onToggleTooltipItalic() {
    this.tooltipItalic = !this.tooltipItalic;
  }

  onToggleTooltipUnderline() {
    this.tooltipUnderline = !this.tooltipUnderline;
  }

toggleLegendBold() { this.legendBold = !this.legendBold; }
toggleLegendItalic() { this.legendItalic = !this.legendItalic; }
toggleLegendUnderline() { this.legendUnderline = !this.legendUnderline; }


  onToggleLegend() {
    this.chartService.toggleLegend(this.legendEnabled)
  }

  onToggleDataColors() {
    this.chartService.toggleDataColors(this.dataColorsEnabled);

    if (this.dataColorsEnabled) {
      // Initialize default colors depending on selected chart
      const defaultColors = this.getDefaultColorsForChart(this.selectedChartType);
      this.dataColors = [...defaultColors];
      this.chartService.setDataColors(this.dataColors);
    }
  }


  toggleBold() {
    this.titleBold = !this.titleBold;
  }

  toggleItalic() {
    this.titleItalic = !this.titleItalic;
  }

  toggleUnderline() {
    this.titleUnderline = !this.titleUnderline;
  }

  setAlignment(align: 'start' | 'middle' | 'end') {
    this.titleAlign = align;
  }

  toggleSubBold() { this.subTitleBold = !this.subTitleBold; }
  toggleSubItalic() { this.subTitleItalic = !this.subTitleItalic; }
  toggleSubUnderline() { this.subTitleUnderline = !this.subTitleUnderline; }
  setSubAlignment(align: 'start' | 'middle' | 'end') { this.subTitleAlign = align; }
  applyDataColors() {
    this.chartService.setDataColors(this.dataColors);
  }
  applyTitle() {
    this.chartService.setChartTitle({
      text: this.titleText,
      fontFamily: this.titleFontFamily,
      fontSize: this.titleFontSize,
      color: this.titleColor,
      bold: this.titleBold,
      italic: this.titleItalic,
      underline: this.titleUnderline,
      align: this.titleAlign,
      borderEnabled: this.titleBorderEnabled,
      borderColor: this.titleBorderColor,
      borderWidth: this.titleBorderWidth
    });
  }

  
applyLegend() {
  this.chartService.updateLegendConfig({
    enabled: this.legendEnabled,
    fontFamily: this.legendFontFamily,
    fontSize: this.legendFontSize,
    color: this.legendColor,
    bold: this.legendBold,
    italic: this.legendItalic,
    underline: this.legendUnderline,
    borderEnabled: this.legendBorderEnabled,
    borderColor: this.legendBorderColor,
    borderWidth: this.legendBorderWidth
  });
}

  applyHighlightConfig() {
    this.chartService.updateHighlightConfig({
      enabled: this.highlightEnabled,
      condition: this.highlightCondition,
      value: this.highlightValue,
      count: this.highlightCount,
      color: this.highlightColor,
      opacity: this.highlightOpacity,
      borderEnabled: this.highlightBorderEnabled,
      borderColor: this.highlightBorderColor,
      borderWidth: this.highlightBorderWidth,
      animationEnabled: this.highlightAnimationEnabled,
      strokeEnabled: this.highlightStrokeEnabled,
      strokeColor: this.highlightStrokeColor,
      strokeWidth: this.highlightStrokeWidth
    });
  }

  resetHighlightFormatting() {
    this.highlightEnabled = false;
    this.highlightCondition = 'above';
    this.highlightValue = 50;
    this.highlightCount = 3;
    this.highlightColor = '#ff6b6b';
    this.highlightOpacity = 80;
    this.highlightBorderEnabled = true;
    this.highlightBorderColor = '#ff0000';
    this.highlightBorderWidth = 2;
    this.highlightAnimationEnabled = true;
    this.highlightStrokeEnabled = true;
    this.highlightStrokeColor = '#ffffff';
    this.highlightStrokeWidth = 1;
    this.applyHighlightConfig();
  }

  applySubtitle() {
    this.chartService.setChartSubtitle({
      text: this.subTitleText,
      fontFamily: this.subTitleFontFamily,
      fontSize: this.subTitleFontSize,
      color: this.subTitleColor,
      bold: this.subTitleBold,
      italic: this.subTitleItalic,
      underline: this.subTitleUnderline,
      align: this.subTitleAlign,
      borderEnabled: this.subTitleBorderEnabled,
      borderColor: this.subTitleBorderColor,
      borderWidth: this.subTitleBorderWidth
    });
  }

  applyDataLabels() {
  this.chartService.updateDataLabelsConfig({
    enabled: this.dataLabelsEnabled,
    fontFamily: this.dataLabelFontFamily,
    fontSize: this.dataLabelFontSize,
    color: this.dataLabelColor,
    bold: this.dataLabelBold,
    italic: this.dataLabelItalic,
    underline: this.dataLabelUnderline
  });
}

applyTooltipConfig() {
    this.chartService.updateTooltipConfig({
      enabled: this.tooltipEnabled,
      fontFamily: this.tooltipFontFamily,
      fontSize: this.tooltipFontSize,
      color: this.tooltipColor,
      bold: this.tooltipBold,
      italic: this.tooltipItalic,
      underline: this.tooltipUnderline,
      bgColor: this.tooltipBgColor,
      bgEnabled: this.tooltipBgEnabled,
      borderEnabled: this.tooltipBorderEnabled,
      borderColor: this.tooltipBorderColor,
      borderWidth: this.tooltipBorderWidth,
      decimalPlaces: this.tooltipDecimalPlaces,
      displayUnit: this.tooltipDisplayUnit
    });
  }


  applyBackground() {
  this.chartService.updateBackgroundConfig({
    enabled: this.bgEnabled,
    color: this.bgColor,
    transparency: this.bgTransparency,
    borderEnabled: this.bgBorderEnabled,
    borderColor: this.bgBorderColor,
    borderWidth: this.bgBorderWidth
  });
}

resetBackground() {
  this.bgEnabled = false;
  this.bgColor = '#ffffff';
  this.bgTransparency = 100;
  this.bgBorderEnabled = false;
  this.bgBorderColor = '#000000';
  this.bgBorderWidth = 1;

  this.applyBackground();
}

resetTooltipFormatting() {
    this.tooltipFontFamily = 'Arial';
    this.tooltipFontSize = 12;
    this.tooltipColor = '#ffffff';
    this.tooltipBold = false;
    this.tooltipItalic = false;
    this.tooltipUnderline = false;
    this.tooltipBgColor = '#333333';
    this.tooltipBgEnabled = true;
    this.tooltipBorderEnabled = true;
    this.tooltipBorderColor = '#cccccc';
    this.tooltipBorderWidth = 1;
    this.tooltipDecimalPlaces = 2;
    this.tooltipDisplayUnit = '';
    this.applyTooltipConfig();
  }

  onTogglePlotArea() {
    this.chartService.togglePlotArea(this.plotAreaEnabled);
  }

  applyPlotArea() {
    // Validate input range
    if (this.plotAreaPercent < 10) {
      this.plotAreaPercent = 10;
    } else if (this.plotAreaPercent > 100) {
      this.plotAreaPercent = 100;
    }
    this.chartService.setPlotArea(this.plotAreaPercent);
  }

  private getDefaultColorsForChart(type: string | null): string[] {
    if (!type) return [];

    if (type === 'pie') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728'];
    }
    else if (type==='donut'){
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728'];
    }
    else if (type === 'column') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2']; // matches 7 columns
    }
    else if (type === 'sunburst') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2']; // you can add more if needed
    }
    else if (type === 'bar') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2']; // matches 7 columns
    }
    else if (type === 'treemap') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd']; // you can add more if needed
    }
    else if (type === 'funnel') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd']; // you can add more if needed
    }
    else if (type === 'pareto') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd']; // you can add more if needed
    }
    else if (type === 'bullet') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c']; // you can add more if needed
    }
    else if (type === 'bubble') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c','#d62728']; // you can add more if needed
    }
     else if (type === 'sankey') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c','#d62728','#9467bd','#1ba02c']; // you can add more if needed
    } else if (type === 'wordcloud') {
      return ['#1f77b4', '#ff7f0e', '#2ca02c','#d62728','#9467bd','#1ba02c']; // you can add more if needed
    }
    return [];
  }

  resetTitleFormatting() {
    this.titleText = '';
    this.titleFontFamily = 'Arial';
    this.titleFontSize = 16;
    this.titleColor = '#000000';
    this.titleBold = false;
    this.titleItalic = false;
    this.titleUnderline = false;
    this.titleAlign = 'middle';
    this.titleBorderEnabled = false;
    this.titleBorderColor = '#000000';
    this.titleBorderWidth = 1;
    this.applyTitle();
  }

  resetSubtitleFormatting() {
    this.subTitleText = '';
    this.subTitleFontFamily = 'Arial';
    this.subTitleFontSize = 14;
    this.subTitleColor = '#666666';
    this.subTitleBold = false;
    this.subTitleItalic = false;
    this.subTitleUnderline = false;
    this.subTitleAlign = 'middle';
    this.subTitleBorderEnabled = false;
    this.subTitleBorderColor = '#000000';
    this.subTitleBorderWidth = 1;
    this.applySubtitle();
  }

  resetLegendFormatting() {
  this.legendFontFamily = 'Arial';
  this.legendFontSize = 12;
  this.legendColor = '#000000';
  this.legendBold = false;
  this.legendItalic = false;
  this.legendUnderline = false;
  this.legendBorderEnabled = false;
  this.legendBorderColor = '#000000';
  this.legendBorderWidth = 1;
  this.applyLegend();
}

getConditionDescription(): string {
    switch (this.highlightCondition) {
      case 'above': return `Values above ${this.highlightValue}`;
      case 'below': return `Values below ${this.highlightValue}`;
      case 'equal': return `Values equal to ${this.highlightValue}`;
      case 'top': return `Top ${this.highlightCount} highest values`;
      case 'bottom': return `Bottom ${this.highlightCount} lowest values`;
      default: return '';
    }
  }
}