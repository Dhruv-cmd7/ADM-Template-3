import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import { ACCENTS, formatCompact, MetricChart, SERIES_COLORS } from './metric-chart';
import { PeriodSelect, ViewToggle } from './metric-controls';
import { useAnimatedCounter } from './AnimatedCounter';
import { BRAND_CONFIG } from '../../config/brand';

export { ACCENTS, formatCompact, MetricChart, SERIES_COLORS, PeriodSelect, ViewToggle };

const DEFAULT_PERIODS = [
  { label: 'Past 7 days', points: 7 },
  { label: 'Past 14 days', points: 14 },
  { label: 'Past 30 days', points: 30 },
];

const NEUTRAL_PCT = 0.5;

const SIZES = {
  sm: {
    h: 'h-[220px]',
    minH: 'min-h-[220px]',
    pad: 'p-4 sm:p-5',
    footer: 'px-4 py-2 sm:px-4.5 sm:py-2.5 h-[38px]',
    title: 'text-[13px] sm:text-[13.5px]',
    headline: 'text-[24px] sm:text-[26px] xl:text-[28px]',
  },
  md: {
    h: 'h-[350px]',
    minH: 'min-h-[350px]',
    pad: 'p-5 sm:p-6',
    footer: 'px-5 py-3 sm:px-6 sm:py-3.5 h-[44px]',
    title: 'text-[15px] sm:text-[16px]',
    headline: 'text-[30px] sm:text-[34px]',
  },
  lg: {
    h: 'h-[420px]',
    minH: 'min-h-[420px]',
    pad: 'p-6 sm:p-8',
    footer: 'px-6 py-3.5 sm:px-8 sm:py-4 h-[48px]',
    title: 'text-[16px] sm:text-[18px]',
    headline: 'text-[38px] sm:text-[46px]',
  },
};

const sliceWindow = (points = [], n) => (n && n < points.length ? points.slice(-n) : points);

export default function ProgressMetricCard({
  title,
  total,
  delta,
  deltaLabel = 'today',
  percent,
  trend,
  unit,
  period = 'Past 30 days',
  periodOptions,
  onPeriodChange,
  defaultView = 'curve',
  showViewToggle = true,
  accent,
  data,
  series,
  defaultIndex,
  size = 'md',
  showStats = true,
  showTrendBadge,
  valueFormatter,
  dateFormatter,
  darkMode,
  showDots = false,
  renderTooltip: renderTooltipProp,
  className = '',
}) {
  const sz = SIZES[size] || SIZES.md;
  const periods = periodOptions ?? DEFAULT_PERIODS;
  const [selectedLabel, setSelectedLabel] = useState(period);
  const [view, setView] = useState(defaultView);
  const [hoverData, setHoverData] = useState(null);

  const baseSeries = useMemo(
    () => (series?.length ? series : [{ name: title, data: data ?? [], accent }]),
    [series, data, title, accent]
  );

  const selectedOption = periods.find((p) => p.label === selectedLabel) ?? periods[periods.length - 1];

  const visibleSeries = useMemo(
    () =>
      baseSeries.map((s) => ({
        ...s,
        data: sliceWindow(s.data, selectedOption?.points),
      })),
    [baseSeries, selectedOption]
  );

  const primary = visibleSeries[0];
  const isMulti = visibleSeries.length > 1;
  const hasData = (primary?.data?.length ?? 0) >= 2;

  const stats = useMemo(() => {
    const vals = primary?.data?.map((d) => d.value) ?? [];
    const sum = vals.reduce((a, b) => a + b, 0);
    const first = vals[0] ?? 0;
    const last = vals[vals.length - 1] ?? 0;
    const prev = vals[vals.length - 2] ?? first;
    const net = last - first;
    return {
      sum,
      net,
      pct: first ? (net / first) * 100 : 0,
      step: last - prev,
      peak: vals.length ? Math.max(...vals) : 0,
      low: vals.length ? Math.min(...vals) : 0,
      avg: vals.length ? sum / vals.length : 0,
      latest: last,
    };
  }, [primary]);

  const resolvedTrend = trend ?? (Math.abs(stats.pct) < NEUTRAL_PCT ? 'flat' : stats.net >= 0 ? 'up' : 'down');
  const resolvedAccent = accent ?? (resolvedTrend === 'up' ? 'emerald' : resolvedTrend === 'down' ? 'rose' : 'neutral');
  const color = ACCENTS[resolvedAccent] || ACCENTS.emerald;
  const TrendIcon = resolvedTrend === 'flat' ? ArrowRight : resolvedTrend === 'down' ? ArrowDown : ArrowUp;

  const fmtCompact = valueFormatter ?? formatCompact;
  const fmtFull = valueFormatter ?? ((n) => Number(n).toLocaleString(BRAND_CONFIG.locale) + (unit ? ` ${unit}` : ''));
  const fmtDate = dateFormatter ?? ((d) => d);
  const sign = (n) => (n >= 0 ? '+' : '−') + fmtCompact(Math.abs(n));

  const isCurrency = unit === BRAND_CONFIG.currencyCode || unit === BRAND_CONFIG.currencySymbol || String(total || '').includes(BRAND_CONFIG.currencySymbol);
  const compactStat = (val) => formatCompact(val, isCurrency);

  const isDefaultPeriod = selectedLabel === period || Boolean(onPeriodChange);
  const displayTotal = isDefaultPeriod
    ? total ?? fmtCompact(stats.latest || stats.sum)
    : isCurrency
    ? BRAND_CONFIG.currencySymbol + Number(stats.latest).toLocaleString(BRAND_CONFIG.locale)
    : Number(stats.latest).toLocaleString(BRAND_CONFIG.locale);

  const displayDelta = delta ?? sign(stats.step);
  const displayPercent =
    isDefaultPeriod && percent ? percent : `${stats.pct >= 0 ? '+' : ''}${Math.abs(stats.pct).toFixed(1)}%`;

  const animatedTotal = useAnimatedCounter(displayTotal, { duration: 750, id: `pmc-${title}` });

  const hoverPointVal = hoverData?.primaryPoint?.value;
  const hoverValue =
    hoverPointVal !== undefined
      ? isCurrency
        ? BRAND_CONFIG.currencySymbol + Number(hoverPointVal).toLocaleString(BRAND_CONFIG.locale)
        : Number(hoverPointVal).toLocaleString(BRAND_CONFIG.locale)
      : null;
  const hoverDate = hoverData?.date;

  let hoverDeltaPct = null;
  if (hoverData && hoverData.index > 0 && primary?.data) {
    const prevPtVal = primary.data[hoverData.index - 1]?.value;
    if (prevPtVal && hoverPointVal !== undefined) {
      const stepDiff = hoverPointVal - prevPtVal;
      const stepPct = (stepDiff / prevPtVal) * 100;
      hoverDeltaPct = `${stepDiff >= 0 ? '+' : ''}${stepPct.toFixed(1)}%`;
    }
  }

  const chartSeries = visibleSeries.map((s, i) => {
    const seriesSum = (s.data || []).reduce((acc, pt) => acc + (Number(pt.value) || 0), 0);
    const hoveredPt = hoverData?.activePoints?.find((ap) => ap.name === s.name);
    const activeVal = hoveredPt ? hoveredPt.value : seriesSum;
    return {
      name: s.name,
      data: s.data,
      sum: seriesSum,
      activeVal,
      color: s.accent && ACCENTS[s.accent] ? ACCENTS[s.accent].stroke : isMulti ? SERIES_COLORS[i % SERIES_COLORS.length] : color.stroke,
    };
  });
  const secondarySeries = isMulti ? chartSeries[1] : null;
  const lastIndex = (primary?.data?.length ?? 1) - 1;
  const fallback = Math.min(defaultIndex ?? lastIndex, lastIndex);

  const themeClasses =
    darkMode === true
      ? 'bg-[#12141C] text-white border-gray-800/80 hover:border-gray-700'
      : darkMode === false
      ? 'bg-white text-gray-900 border-gray-100 hover:border-gray-200'
      : 'bg-card text-foreground border-border hover:border-foreground/20';

  const shell = `relative flex ${sz.h || sz.minH} w-full flex-col justify-between overflow-hidden rounded-[22px] sm:rounded-[26px] border shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[box-shadow,border-color] duration-200 hover:shadow-md ${themeClasses} ${className}`;

  if (!hasData) {
    return (
      <div className={shell}>
        <div className={`flex flex-1 flex-col ${sz.pad}`}>
          <h3 className={`${sz.title} font-semibold tracking-tight text-foreground`}>{title}</h3>
          <div className="flex flex-1 flex-col items-center justify-center gap-1 py-10 text-center">
            <p className="text-sm font-medium text-foreground">No data yet</p>
            <p className="text-xs text-muted-foreground">Metrics will appear once data is available.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className={`relative z-10 flex flex-col ${sz.pad} pb-0 shrink-0`}>
        {size === 'sm' ? (
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h3 className={`${sz.title} font-semibold tracking-tight text-foreground truncate`}>{title}</h3>
              <div className="flex items-center gap-1.5 pointer-events-auto shrink-0" onMouseMove={(e) => e.stopPropagation()}>
                {showViewToggle && <ViewToggle value={view} onChange={setView} />}
                <PeriodSelect
                  value={selectedLabel}
                  options={periods}
                  onChange={(opt) => {
                    setSelectedLabel(opt.label);
                    onPeriodChange?.(opt);
                  }}
                  accentText={color.text}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-nowrap min-w-0">
              <div className={`${sz.headline} font-bold leading-none tracking-tight text-foreground truncate shrink-0`}>
                {hoverValue ? hoverValue : animatedTotal}
              </div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold shrink-0"
                style={{ color: color.text, backgroundColor: `${color.stroke}18`, border: `1px solid ${color.stroke}30` }}
              >
                <TrendIcon size={11} strokeWidth={2.5} />
                <span>{hoverDeltaPct ?? displayPercent}</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-3 min-w-0">
              <h3 className={`${sz.title} font-semibold tracking-tight text-foreground truncate`}>{title}</h3>
              <div className="flex items-center gap-2 pointer-events-auto shrink-0" onMouseMove={(e) => e.stopPropagation()}>
                {showViewToggle && <ViewToggle value={view} onChange={setView} />}
                <PeriodSelect
                  value={selectedLabel}
                  options={periods}
                  onChange={(opt) => {
                    setSelectedLabel(opt.label);
                    onPeriodChange?.(opt);
                  }}
                  accentText={color.text}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="flex flex-wrap items-center gap-4 sm:gap-5 min-w-0">
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`${sz.headline} font-bold leading-none tracking-tight text-foreground tabular-nums truncate`}>
                      {hoverValue ? hoverValue : animatedTotal}
                    </div>
                    {(showTrendBadge ?? !isMulti) && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold shrink-0"
                        style={{ color: color.text, backgroundColor: `${color.stroke}18`, border: `1px solid ${color.stroke}30` }}
                      >
                        <TrendIcon size={11.5} strokeWidth={2.5} />
                        <span>{hoverDeltaPct ?? displayPercent}</span>
                      </span>
                    )}
                  </div>
                  {isMulti && primary && (
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ background: chartSeries[0]?.color || color.stroke }} />
                      <span>{primary.name}</span>
                    </span>
                  )}
                </div>

                {secondarySeries && (
                  <>
                    <div className="h-9 w-px bg-foreground/[0.08] shrink-0 hidden sm:block" aria-hidden="true" />
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className={`${sz.headline} font-bold leading-none tracking-tight text-foreground tabular-nums truncate`}>
                        {isCurrency
                          ? BRAND_CONFIG.currencySymbol + Number(secondarySeries.activeVal).toLocaleString(BRAND_CONFIG.locale)
                          : Number(secondarySeries.activeVal).toLocaleString(BRAND_CONFIG.locale)}
                      </div>
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ background: secondarySeries.color }} />
                        <span>{secondarySeries.name}</span>
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative w-full flex-1 min-h-[90px] sm:min-h-[105px] overflow-hidden pointer-events-auto">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse 75% 70% at 85% 75%, ${color.stroke}20 0%, ${color.stroke}05 55%, transparent 80%)` }}
        />
        <div className="absolute inset-0">
          <MetricChart
            series={chartSeries}
            view={view}
            defaultIndex={fallback}
            hoverIndex={hoverData ? hoverData.index : null}
            valueFormatter={fmtFull}
            dateFormatter={fmtDate}
            yAxisFormatter={(v) => formatCompact(v, isCurrency)}
            showDots={showDots}
            showGrid={true}
            showAxes={size !== 'sm'}
            onHoverChange={setHoverData}
            renderTooltip={renderTooltipProp !== undefined ? renderTooltipProp : size !== 'sm'}
          />
        </div>
      </div>

      <div className={`relative z-10 flex items-center justify-between gap-2 border-t border-foreground/[0.06] bg-card/90 backdrop-blur-sm ${sz.footer} text-[12px] min-w-0 shrink-0`}>
        <div className="flex items-center gap-1.5 shrink-0 min-w-0">
          {hoverDate ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-semibold text-foreground text-[11px] sm:text-[11.5px] truncate">{hoverDate}</span>
              <span className="text-[11px] font-semibold shrink-0" style={{ color: color.text }}>
                ({hoverDeltaPct ?? displayDelta})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-semibold truncate" style={{ color: color.text }}>
                {displayDelta}
              </span>{' '}
              <span className="text-muted-foreground text-[11px] truncate">{deltaLabel}</span>
            </div>
          )}
        </div>

        {showStats && (
          <div className="flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-[11px] text-muted-foreground shrink-0 whitespace-nowrap">
            <span>
              <span className="font-semibold text-foreground/90">{compactStat(stats.peak)}</span> peak
            </span>
            <span className="opacity-30">·</span>
            {size !== 'sm' && (
              <>
                <span>
                  <span className="font-semibold text-foreground/90">{compactStat(stats.low)}</span> low
                </span>
                <span className="opacity-30">·</span>
              </>
            )}
            <span>
              <span className="font-semibold text-foreground/90">{compactStat(Math.round(stats.avg))}</span> avg
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
