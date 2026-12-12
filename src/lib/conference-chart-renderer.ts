import type { CompleteTrackPoint } from './types';
import { echarts, escapeHtml, getChartTheme, type EChartsInstance } from './echarts-core';

export function renderSingleConferenceChart(
  container: HTMLElement,
  existingChart: EChartsInstance | null,
  seriesName: string,
  points: CompleteTrackPoint[]
): EChartsInstance {
  const chart = existingChart ?? echarts.init(container);
  const theme = getChartTheme();

  if (points.length === 0) {
    chart.clear();
    chart.setOption({
      title: {
        text: `No complete acceptance-rate records yet for ${seriesName}`,
        left: 'center',
        top: 'middle',
        textStyle: { color: theme.textMuted, fontSize: 15, fontWeight: 500 },
      },
    });
    return chart;
  }

  const ordered = [...points].sort((a, b) => a.year - b.year);
  const isNarrow = window.innerWidth < 768;
  const maxVisible = isNarrow ? 12 : 28;
  const needsZoom = ordered.length > maxVisible;
  const startIndex = needsZoom ? Math.max(0, ordered.length - maxVisible) : 0;

  chart.setOption(
    {
      animationDuration: 420,
      animationEasing: 'cubicOut',
      grid: {
        top: 56,
        left: isNarrow ? 48 : 64,
        right: isNarrow ? 48 : 64,
        bottom: needsZoom ? 74 : 40,
      },
      legend: {
        top: 8,
        left: 'center',
        itemGap: 18,
        textStyle: {
          color: theme.textMuted,
          fontSize: 12,
          fontFamily: 'Inter Variable, sans-serif',
        },
      },
      dataZoom: needsZoom
        ? [
            {
              type: 'slider',
              xAxisIndex: 0,
              startValue: startIndex,
              endValue: ordered.length - 1,
              height: 22,
              bottom: 12,
              borderColor: theme.axisLine,
              fillerColor: theme.isDark ? 'rgba(96, 165, 250, 0.2)' : 'rgba(0, 64, 152, 0.14)',
              handleStyle: { color: theme.blue },
              textStyle: { color: theme.textMuted, fontSize: 11 },
            },
            {
              type: 'inside',
              xAxisIndex: 0,
            },
          ]
        : [],
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        padding: [12, 14],
        textStyle: {
          color: theme.text,
          fontFamily: 'Inter Variable, sans-serif',
          fontSize: 13,
        },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [];
          const idx = list[0]?.dataIndex;
          const pt = ordered[idx];
          if (!pt) return '';
          const ordinalBadge = pt.ordinal ? ` <span style="opacity:.7">(${escapeHtml(pt.ordinal)})</span>` : '';
          return `
            <div style="min-width: 220px;">
              <div style="font-weight:700;font-size:14px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid ${theme.tooltipBorder};">
                ${escapeHtml(seriesName)} ${pt.year}${ordinalBadge}
              </div>
              <div style="display:grid;grid-template-columns:1fr auto;gap:4px 16px;font-variant-numeric:tabular-nums;">
                <span style="color:${theme.textMuted}">Accepted</span>
                <strong style="color:${theme.amber}">${pt.num_acc.toLocaleString('en-US')}</strong>
                <span style="color:${theme.textMuted}">Rejected</span>
                <strong>${pt.num_rej.toLocaleString('en-US')}</strong>
                <span style="color:${theme.textMuted}">Submitted</span>
                <strong>${pt.num_sub.toLocaleString('en-US')}</strong>
                <span style="color:${theme.textMuted}">Acceptance Rate</span>
                <strong style="color:${theme.blue}">${pt.acc_rate.toFixed(1)}%</strong>
                ${
                  pt.location
                    ? `<span style="color:${theme.textMuted}">Location</span><span style="text-align:right">${escapeHtml(pt.location)}</span>`
                    : ''
                }
              </div>
              ${
                pt.note
                  ? `<div style="margin-top:8px;padding-top:6px;border-top:1px solid ${theme.tooltipBorder};font-size:11px;color:${theme.textMuted};max-width:260px;white-space:normal;line-height:1.4;">${escapeHtml(pt.note)}</div>`
                  : ''
              }
            </div>
          `;
        },
      },
      xAxis: {
        type: 'category',
        data: ordered.map((d) => String(d.year)),
        axisLine: { lineStyle: { color: theme.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          color: theme.textMuted,
          fontSize: 12,
          fontFamily: 'JetBrains Mono Variable, monospace',
        },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Papers',
          nameTextStyle: { color: theme.textMuted, fontSize: 11, padding: [0, 0, 4, 0] },
          axisLabel: {
            color: theme.textMuted,
            fontSize: 11,
            fontFamily: 'JetBrains Mono Variable, monospace',
            formatter: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : String(v)),
          },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
        },
        {
          type: 'value',
          name: 'Rate',
          position: 'right',
          nameTextStyle: { color: theme.textMuted, fontSize: 11, padding: [0, 0, 4, 0] },
          axisLabel: {
            color: theme.textMuted,
            fontSize: 11,
            fontFamily: 'JetBrains Mono Variable, monospace',
            formatter: '{value}%',
          },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: 'Accepted',
          type: 'bar',
          stack: 'papers',
          barMaxWidth: 34,
          data: ordered.map((d) => d.num_acc),
          itemStyle: {
            color: theme.amber,
            borderRadius: [0, 0, 2, 2],
          },
        },
        {
          name: 'Rejected',
          type: 'bar',
          stack: 'papers',
          barMaxWidth: 34,
          data: ordered.map((d) => d.num_rej),
          itemStyle: {
            color: theme.isDark ? '#2A436B' : '#004098',
            borderRadius: [3, 3, 0, 0],
          },
        },
        {
          name: 'Acceptance Rate',
          type: 'line',
          yAxisIndex: 1,
          smooth: 0.15,
          symbol: 'circle',
          symbolSize: 7,
          data: ordered.map((d) => d.acc_rate),
          itemStyle: {
            color: theme.amber,
            borderColor: theme.surface,
            borderWidth: 2,
          },
          lineStyle: {
            color: theme.isDark ? '#FBBF24' : '#B45309',
            width: 2.5,
          },
        },
      ],
    },
    true
  );

  return chart;
}
