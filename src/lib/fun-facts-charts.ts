import type { FunFactsPayload } from './types';
import { echarts, escapeHtml, getChartTheme, type EChartsInstance } from './echarts-core';

type ChartRenderer = (el: HTMLElement, data: FunFactsPayload, existing: EChartsInstance | null) => EChartsInstance;

function initOrReuse(el: HTMLElement, existing: EChartsInstance | null): EChartsInstance {
  return existing ?? echarts.init(el);
}

function renderHorizontalBar(
  el: HTMLElement,
  existing: EChartsInstance | null,
  items: Array<{ name: string; value: number; subtitle?: string }>,
  options: {
    color?: string;
    valueSuffix?: string;
    xAxisName?: string;
    inverse?: boolean;
    decimals?: number;
  }
): EChartsInstance {
  const chart = initOrReuse(el, existing);
  const theme = getChartTheme();
  const suffix = options.valueSuffix ?? '';
  const decimals = options.decimals ?? 0;
  const barColor = options.color ?? theme.blue;

  chart.setOption(
    {
      animationDuration: 360,
      grid: { top: 20, left: 150, right: 60, bottom: 32 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: theme.text, fontSize: 13 },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [];
          const idx = list[0]?.dataIndex;
          const item = items[idx];
          if (!item) return '';
          const valStr = decimals > 0 ? item.value.toFixed(decimals) : item.value.toLocaleString('en-US');
          return `<div><strong>${escapeHtml(item.name)}</strong><div style="margin-top:4px;font-family:JetBrains Mono Variable,monospace;color:${theme.blue}">${valStr}${escapeHtml(suffix)}</div>${item.subtitle ? `<div style="margin-top:3px;font-size:11px;color:${theme.textMuted}">${escapeHtml(item.subtitle)}</div>` : ''}</div>`;
        },
      },
      xAxis: {
        type: 'value',
        name: options.xAxisName ?? '',
        nameTextStyle: { color: theme.textMuted, fontSize: 11 },
        splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
        axisLabel: {
          color: theme.textMuted,
          fontFamily: 'JetBrains Mono Variable, monospace',
          fontSize: 11,
          formatter: (v: number) =>
            suffix
              ? `${v}${suffix}`
              : v >= 1000
                ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`
                : String(v),
        },
      },
      yAxis: {
        type: 'category',
        inverse: options.inverse ?? true,
        data: items.map((i) => i.name),
        axisLine: { lineStyle: { color: theme.axisLine } },
        axisTick: { show: false },
        axisLabel: { color: theme.text, fontSize: 12 },
      },
      series: [
        {
          type: 'bar',
          data: items.map((i) => i.value),
          barMaxWidth: 20,
          itemStyle: { color: barColor, borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: 'right',
            color: theme.textMuted,
            fontFamily: 'JetBrains Mono Variable, monospace',
            fontSize: 11,
            formatter: (p: { value: number }) =>
              `${decimals > 0 ? Number(p.value).toFixed(decimals) : Number(p.value).toLocaleString('en-US')}${suffix}`,
          },
        },
      ],
    },
    true
  );

  return chart;
}

export const FUN_FACT_RENDERERS: Record<string, ChartRenderer> = {
  'viz-yearly-num': (el, data, existing) => {
    const chart = initOrReuse(el, existing);
    const theme = getChartTheme();
    const { years, submissions, acceptances, rates } = data.yearly;
    const isNarrow = window.innerWidth < 768;

    chart.setOption(
      {
        animationDuration: 400,
        grid: { top: 52, left: isNarrow ? 50 : 68, right: isNarrow ? 48 : 62, bottom: 72 },
        legend: { top: 8, textStyle: { color: theme.textMuted, fontSize: 12 } },
        dataZoom: [
          {
            type: 'slider',
            startValue: Math.max(0, years.length - (isNarrow ? 15 : 30)),
            endValue: years.length - 1,
            height: 22,
            bottom: 12,
            borderColor: theme.axisLine,
            textStyle: { color: theme.textMuted },
          },
          { type: 'inside' },
        ],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: theme.tooltipBg,
          borderColor: theme.tooltipBorder,
          textStyle: { color: theme.text, fontSize: 13 },
        },
        xAxis: {
          type: 'category',
          data: years.map(String),
          axisLine: { lineStyle: { color: theme.axisLine } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', fontSize: 11 },
        },
        yAxis: [
          {
            type: 'value',
            name: 'Papers',
            nameTextStyle: { color: theme.textMuted, fontSize: 11 },
            splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
            axisLabel: {
              color: theme.textMuted,
              fontFamily: 'JetBrains Mono Variable, monospace',
              fontSize: 11,
              formatter: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)),
            },
          },
          {
            type: 'value',
            name: 'Avg Rate',
            position: 'right',
            nameTextStyle: { color: theme.textMuted, fontSize: 11 },
            splitLine: { show: false },
            axisLabel: {
              color: theme.textMuted,
              fontFamily: 'JetBrains Mono Variable, monospace',
              fontSize: 11,
              formatter: '{value}%',
            },
          },
        ],
        series: [
          {
            name: 'Submitted',
            type: 'bar',
            data: submissions,
            itemStyle: { color: theme.blue, borderRadius: [3, 3, 0, 0] },
          },
          {
            name: 'Accepted',
            type: 'bar',
            data: acceptances,
            itemStyle: { color: theme.amber, borderRadius: [3, 3, 0, 0] },
          },
          {
            name: 'Weighted Rate (%)',
            type: 'line',
            yAxisIndex: 1,
            smooth: 0.2,
            symbolSize: 5,
            data: rates,
            lineStyle: { width: 2.2, color: theme.isDark ? '#34D399' : '#0F766E' },
            itemStyle: { color: theme.isDark ? '#34D399' : '#0F766E' },
          },
        ],
      },
      true
    );
    return chart;
  },

  'viz-trending-quadrant': (el, data, existing) => {
    const chart = initOrReuse(el, existing);
    const theme = getChartTheme();
    const items = data.trendingStats;

    chart.setOption(
      {
        animationDuration: 400,
        grid: { top: 52, left: 66, right: 36, bottom: 54 },
        tooltip: {
          backgroundColor: theme.tooltipBg,
          borderColor: theme.tooltipBorder,
          textStyle: { color: theme.text, fontSize: 13 },
          formatter: (p: { data: { raw: (typeof items)[number] } }) => {
            const d = p.data.raw;
            return `
              <div style="min-width:210px">
                <div style="font-weight:700;margin-bottom:6px">${escapeHtml(d.series)} <span style="opacity:.65">(${escapeHtml(d.discipline)})</span></div>
                <div style="font-family:JetBrains Mono Variable,monospace;font-size:12px;line-height:1.6">
                  Span: ${d.baselineYear} → ${d.latestYear}<br/>
                  Submission growth: <strong style="color:${d.growthPct >= 0 ? theme.amber : theme.blue}">${d.growthPct >= 0 ? '+' : ''}${d.growthPct.toFixed(1)}%</strong><br/>
                  Rate shift: <strong>${d.rateShiftPts >= 0 ? '+' : ''}${d.rateShiftPts.toFixed(1)} pts</strong><br/>
                  Latest: ${d.latestSub.toLocaleString('en-US')} sub · ${d.latestRate.toFixed(1)}%
                </div>
              </div>
            `;
          },
        },
        xAxis: {
          type: 'value',
          name: '5-Event Submission Growth (%)',
          nameLocation: 'middle',
          nameGap: 32,
          nameTextStyle: { color: theme.textMuted, fontSize: 12 },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', formatter: '{value}%' },
        },
        yAxis: {
          type: 'value',
          name: 'Acceptance Rate Shift (pts)',
          nameGap: 16,
          nameTextStyle: { color: theme.textMuted, fontSize: 11 },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', formatter: '{value} pts' },
        },
        series: [
          {
            type: 'scatter',
            labelLayout: { hideOverlap: true },
            symbolSize: (_val: number[], params: { data: { raw: (typeof items)[number] } }) => {
              const sub = params.data.raw.latestSub;
              return Math.max(8, Math.min(34, Math.sqrt(sub) * 0.24));
            },
            data: items.map((d) => ({
              value: [d.growthPct, d.rateShiftPts],
              raw: d,
              itemStyle: {
                color: d.growthPct >= 0 ? theme.amber : theme.blue,
                opacity: 0.78,
                borderColor: theme.surface,
                borderWidth: 1.5,
              },
            })),
            label: {
              show: true,
              position: 'top',
              fontSize: 10,
              color: theme.textMuted,
              formatter: (p: { data: { raw: (typeof items)[number] } }) => {
                const d = p.data.raw;
                return Math.abs(d.growthPct) > 85 || Math.abs(d.rateShiftPts) > 8 || d.latestSub > 6000 ? d.series : '';
              },
            },
            markLine: {
              silent: true,
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: theme.axisLine, type: 'solid', width: 1.2 },
              data: [{ xAxis: 0 }, { yAxis: 0 }],
            },
          },
        ],
      },
      true
    );
    return chart;
  },

  'viz-country': (el, data, existing) =>
    renderHorizontalBar(el, existing, data.countries, {
      color: getChartTheme().blue,
      xAxisName: 'Editions Hosted',
    }),

  'viz-city': (el, data, existing) => {
    const chart = initOrReuse(el, existing);
    const theme = getChartTheme();
    const items = data.cities;

    chart.setOption(
      {
        animationDuration: 360,
        grid: { top: 20, left: 165, right: 56, bottom: 32 },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: theme.tooltipBg,
          borderColor: theme.tooltipBorder,
          textStyle: { color: theme.text, fontSize: 12 },
          formatter: (params: unknown) => {
            const list = Array.isArray(params) ? params : [];
            const item = items[list[0]?.dataIndex];
            if (!item) return '';
            const sample = item.conferences
              .slice(0, 18)
              .map((c) => `<span>${escapeHtml(c.name)}</span>`)
              .join('');
            const more = item.conferences.length > 18 ? `<div style="margin-top:4px;opacity:.7">+${item.conferences.length - 18} more…</div>` : '';
            return `
              <div style="max-width:340px">
                <div style="font-weight:700;margin-bottom:6px">${escapeHtml(item.name)} — ${item.value} editions</div>
                <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 10px;font-size:11px;color:${theme.textMuted}">${sample}</div>
                ${more}
              </div>
            `;
          },
        },
        xAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', fontSize: 11 },
        },
        yAxis: {
          type: 'category',
          inverse: true,
          data: items.map((c) => c.name),
          axisLine: { lineStyle: { color: theme.axisLine } },
          axisTick: { show: false },
          axisLabel: { color: theme.text, fontSize: 11.5 },
        },
        series: [
          {
            type: 'bar',
            data: items.map((c) => c.value),
            barMaxWidth: 16,
            itemStyle: { color: theme.amber, borderRadius: [0, 4, 4, 0] },
            label: {
              show: true,
              position: 'right',
              color: theme.textMuted,
              fontFamily: 'JetBrains Mono Variable, monospace',
              fontSize: 11,
            },
          },
        ],
      },
      true
    );
    return chart;
  },

  'viz-discipline': (el, data, existing) => {
    const chart = initOrReuse(el, existing);
    const theme = getChartTheme();
    const top16 = data.disciplines.slice(0, 16);
    const othersVal = data.disciplines.slice(16).reduce((s, d) => s + d.value, 0);
    const pieData = othersVal > 0 ? [...top16, { name: 'Other Subfields', label: 'Other Subfields', value: othersVal }] : top16;

    chart.setOption(
      {
        animationDuration: 400,
        tooltip: {
          trigger: 'item',
          backgroundColor: theme.tooltipBg,
          borderColor: theme.tooltipBorder,
          textStyle: { color: theme.text, fontSize: 13 },
          formatter: '{b}: <strong>{c}</strong> papers ({d}%)',
        },
        legend: {
          type: 'scroll',
          bottom: 0,
          textStyle: { color: theme.textMuted, fontSize: 11.5 },
        },
        series: [
          {
            type: 'pie',
            radius: ['42%', '72%'],
            center: ['50%', '46%'],
            itemStyle: { borderRadius: 5, borderColor: theme.surface, borderWidth: 2 },
            label: { color: theme.text, fontSize: 11.5 },
            data: pieData.map((d) => ({ name: d.name, value: d.value })),
          },
        ],
      },
      true
    );
    return chart;
  },

  'viz-conference-paper': (el, data, existing) =>
    renderHorizontalBar(
      el,
      existing,
      data.conferencePapers.slice(0, 25).map((c) => ({ name: c.name, value: c.value })),
      { color: getChartTheme().blue, xAxisName: 'Accepted Papers' }
    ),

  'viz-scatter': (el, data, existing) => {
    const chart = initOrReuse(el, existing);
    const theme = getChartTheme();
    const defaultActive = new Set(['NeurIPS', 'ICML', 'ICLR', 'CVPR', 'AAAI', 'ACL', 'EMNLP', 'CHI', 'SIGMOD', 'OSDI']);
    const selected: Record<string, boolean> = {};
    for (const item of data.scatterAll) {
      selected[item.conf] = defaultActive.has(item.conf);
    }

    chart.setOption(
      {
        animationDuration: 360,
        grid: { top: 44, left: 66, right: 24, bottom: 84 },
        legend: {
          type: 'scroll',
          bottom: 4,
          selected,
          selector: [
            { type: 'all', title: 'All' },
            { type: 'inverse', title: 'Inv' },
          ],
          textStyle: { color: theme.textMuted, fontSize: 11 },
        },
        tooltip: {
          backgroundColor: theme.tooltipBg,
          borderColor: theme.tooltipBorder,
          textStyle: { color: theme.text, fontSize: 12 },
          formatter: (p: { value: [number, number, number, string] }) => {
            const [sub, acc, rate, name] = p.value;
            return `<strong>${escapeHtml(name)}</strong><br/>Submitted: ${sub.toLocaleString('en-US')}<br/>Accepted: ${acc.toLocaleString('en-US')}<br/>Rate: ${rate.toFixed(1)}%`;
          },
        },
        xAxis: {
          type: 'value',
          name: 'Submissions',
          nameLocation: 'middle',
          nameGap: 28,
          nameTextStyle: { color: theme.textMuted, fontSize: 11 },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          name: 'Accepted',
          nameTextStyle: { color: theme.textMuted, fontSize: 11 },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', fontSize: 11 },
        },
        series: data.scatterAll.map((item) => ({
          name: item.conf,
          type: 'scatter',
          symbolSize: 8,
          data: item.points,
        })),
      },
      true
    );
    return chart;
  },

  'viz-scatter-latest': (el, data, existing) => {
    const chart = initOrReuse(el, existing);
    const theme = getChartTheme();

    chart.setOption(
      {
        animationDuration: 360,
        grid: { top: 40, left: 66, right: 28, bottom: 52 },
        tooltip: {
          backgroundColor: theme.tooltipBg,
          borderColor: theme.tooltipBorder,
          textStyle: { color: theme.text, fontSize: 12 },
          formatter: (p: { value: [number, number, number, string] }) => {
            const [sub, acc, rate, name] = p.value;
            return `<strong>${escapeHtml(name)}</strong><br/>Submitted: ${sub.toLocaleString('en-US')}<br/>Accepted: ${acc.toLocaleString('en-US')}<br/>Rate: ${rate.toFixed(1)}%`;
          },
        },
        xAxis: {
          type: 'log',
          name: 'Latest Submissions (log scale)',
          nameLocation: 'middle',
          nameGap: 30,
          nameTextStyle: { color: theme.textMuted, fontSize: 11 },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          name: 'Acceptance Rate (%)',
          nameTextStyle: { color: theme.textMuted, fontSize: 11 },
          splitLine: { lineStyle: { color: theme.splitLine, type: 'dashed' } },
          axisLabel: { color: theme.textMuted, fontFamily: 'JetBrains Mono Variable, monospace', fontSize: 11, formatter: '{value}%' },
        },
        series: [
          {
            type: 'scatter',
            labelLayout: { hideOverlap: true },
            symbolSize: 10,
            data: data.scatterLatest.map((item) => ({
              value: [item.point[0], item.point[2], item.point[1], item.point[3]],
              itemStyle: { color: theme.blue, opacity: 0.78 },
            })),
            tooltip: {
              formatter: (p: { value: [number, number, number, string] }) => {
                const [sub, rate, acc, name] = p.value;
                return `<strong>${escapeHtml(name)}</strong><br/>Submitted: ${sub.toLocaleString('en-US')}<br/>Accepted: ${acc.toLocaleString('en-US')}<br/>Rate: ${rate.toFixed(1)}%`;
              },
            },
            label: {
              show: true,
              position: 'right',
              fontSize: 10,
              color: theme.textMuted,
              formatter: (p: { value: [number, number, number, string] }) =>
                p.value[0] > 4500 || p.value[1] < 13 || p.value[1] > 38 ? p.value[3].split(' ')[0] : '',
            },
          },
        ],
      },
      true
    );
    return chart;
  },

  'viz-picky': (el, data, existing) =>
    renderHorizontalBar(el, existing, data.mostPicky, {
      color: getChartTheme().blue,
      valueSuffix: '%',
      decimals: 1,
      xAxisName: 'Avg Rate (%)',
    }),

  'viz-picky-single': (el, data, existing) =>
    renderHorizontalBar(
      el,
      existing,
      data.mostPickySingle.map((s) => ({
        name: s.name,
        value: s.rate,
        subtitle: `${s.acc.toLocaleString('en-US')} accepted / ${s.sub.toLocaleString('en-US')} submitted`,
      })),
      {
        color: getChartTheme().amber,
        valueSuffix: '%',
        decimals: 1,
        xAxisName: 'Rate (%)',
      }
    ),

  'viz-generous': (el, data, existing) =>
    renderHorizontalBar(el, existing, data.mostGenerous, {
      color: getChartTheme().isDark ? '#34D399' : '#0F766E',
      valueSuffix: '%',
      decimals: 1,
      xAxisName: 'Avg Rate (%)',
    }),

  'viz-large': (el, data, existing) =>
    renderHorizontalBar(
      el,
      existing,
      data.largestHistory.map((item) => ({
        name: item.name,
        value: item.value,
        subtitle: `Across ${item.numConf} recorded editions`,
      })),
      { color: getChartTheme().blue, xAxisName: 'Total Accepted Papers' }
    ),

  'viz-small': (el, data, existing) =>
    renderHorizontalBar(
      el,
      existing,
      data.smallestYearly.map((item) => ({
        name: item.name,
        value: item.avgAcc,
        subtitle: `${item.totalAcc.toLocaleString('en-US')} total across ${item.numConf} editions`,
      })),
      { color: getChartTheme().amber, decimals: 1, xAxisName: 'Avg Accepted / Year' }
    ),

  'viz-old': (el, data, existing) => {
    const currentYear = new Date().getFullYear();
    return renderHorizontalBar(
      el,
      existing,
      data.oldestConferences.map((item) => ({
        name: item.name,
        value: currentYear - item.year,
        subtitle: `Founded in ${item.year}`,
      })),
      { color: getChartTheme().blue, valueSuffix: ' yrs', xAxisName: 'Age (Years)' }
    );
  },

  'viz-young': (el, data, existing) => {
    const currentYear = new Date().getFullYear();
    return renderHorizontalBar(
      el,
      existing,
      data.youngestConferences.map((item) => ({
        name: item.name,
        value: currentYear - item.year,
        subtitle: `Founded in ${item.year}`,
      })),
      { color: getChartTheme().amber, valueSuffix: ' yrs', xAxisName: 'Age (Years)' }
    );
  },
};
