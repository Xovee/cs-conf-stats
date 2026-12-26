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
  const visibleCount = Math.min(ordered.length, maxVisible);

  const barAcceptedColor = theme.isDark ? '#F59E3F' : '#F08300';
  const barNotAcceptedColor = theme.isDark ? '#2B4C7E' : '#004098';
  const rateLineColor = theme.isDark ? '#F1F5F9' : '#141923';
  const markerSize = visibleCount > 22 ? 5 : 6;

  chart.setOption(
    {
      animationDuration: 380,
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
        itemGap: 20,
        itemWidth: 14,
        itemHeight: 10,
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
              fillerColor: theme.isDark ? 'rgba(96, 165, 250, 0.18)' : 'rgba(0, 64, 152, 0.12)',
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
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: theme.axisLine,
            width: 1,
            type: 'dashed',
          },
        },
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
                <span style="color:${theme.textMuted}">Not accepted</span>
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
        axisLine: { lineStyle: { color: theme.axisLine, width: 1.2 } },
        axisTick: { show: false },
        axisLabel: {
          color: theme.textMuted,
          fontSize: 12,
          margin: 10,
          fontFamily: 'JetBrains Mono Variable, monospace',
        },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Papers',
          nameTextStyle: { color: theme.textMuted, fontSize: 11, padding: [0, 0, 6, 0] },
          axisLine: { show: false },
          axisTick: { show: false },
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
          nameTextStyle: { color: theme.textMuted, fontSize: 11, padding: [0, 0, 6, 0] },
          axisLine: { show: false },
          axisTick: { show: false },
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
          barMaxWidth: 30,
          data: ordered.map((d) => d.num_acc),
          itemStyle: {
            color: barAcceptedColor,
            borderRadius: [0, 0, 2, 2],
          },
        },
        {
          name: 'Not accepted',
          type: 'bar',
          stack: 'papers',
          barMaxWidth: 30,
          data: ordered.map((d) => d.num_rej),
          itemStyle: {
            color: barNotAcceptedColor,
            borderRadius: [3, 3, 0, 0],
          },
        },
        {
          name: 'Acceptance Rate',
          type: 'line',
          yAxisIndex: 1,
          z: 5,
          smooth: false,
          symbol: 'circle',
          symbolSize: markerSize,
          showSymbol: true,
          data: ordered.map((d) => d.acc_rate),
          itemStyle: {
            color: theme.surface,
            borderColor: rateLineColor,
            borderWidth: 2,
          },
          lineStyle: {
            color: rateLineColor,
            width: 2.25,
            cap: 'round',
            join: 'round',
            shadowBlur: 5,
            shadowColor: theme.surface,
          },
          emphasis: {
            scale: 1.45,
            itemStyle: {
              color: rateLineColor,
              borderColor: theme.surface,
              borderWidth: 2,
            },
          },
        },
      ],
    },
    true
  );

  return chart;
}
