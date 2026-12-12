import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart, ScatterChart } from 'echarts/charts';
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TitleComponent,
  ToolboxComponent,
  TooltipComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { LabelLayout } from 'echarts/features';

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  MarkLineComponent,
  TitleComponent,
  ToolboxComponent,
  LabelLayout,
  CanvasRenderer,
]);

export { echarts };
export type EChartsInstance = ReturnType<typeof echarts.init>;

export interface ChartThemePalette {
  isDark: boolean;
  blue: string;
  blueMuted: string;
  amber: string;
  text: string;
  textMuted: string;
  splitLine: string;
  axisLine: string;
  tooltipBg: string;
  tooltipBorder: string;
  surface: string;
  seriesColors: string[];
}

export function getChartTheme(): ChartThemePalette {
  const isDark = document.documentElement.classList.contains('dark');
  if (isDark) {
    return {
      isDark: true,
      blue: '#60A5FA',
      blueMuted: '#2B4C7E',
      amber: '#F59E3F',
      text: '#E2E8F0',
      textMuted: '#94A3B8',
      splitLine: 'rgba(148, 163, 184, 0.14)',
      axisLine: 'rgba(148, 163, 184, 0.25)',
      tooltipBg: '#0F172A',
      tooltipBorder: '#334155',
      surface: '#121A29',
      seriesColors: [
        '#60A5FA',
        '#F59E3F',
        '#34D399',
        '#C084FC',
        '#F472B6',
        '#2DD4BF',
        '#FBBF24',
        '#818CF8',
      ],
    };
  }

  return {
    isDark: false,
    blue: '#004098',
    blueMuted: '#B8CDE8',
    amber: '#D9730D',
    text: '#1E293B',
    textMuted: '#64748B',
    splitLine: 'rgba(148, 163, 184, 0.22)',
    axisLine: 'rgba(100, 116, 139, 0.3)',
    tooltipBg: '#FFFFFF',
    tooltipBorder: '#E2E8F0',
    surface: '#FFFFFF',
    seriesColors: [
      '#004098',
      '#D9730D',
      '#0F766E',
      '#7C3AED',
      '#BE185D',
      '#0284C7',
      '#B45309',
      '#4338CA',
    ],
  };
}

export function onThemeChange(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener('csconf-theme-change', handler);
  return () => window.removeEventListener('csconf-theme-change', handler);
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[char] || char
  );
}
