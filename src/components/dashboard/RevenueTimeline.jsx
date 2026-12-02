import React, { useId, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { buildRevenueTimeline, localDay } from '../../utils/revenueTimeline';
import { BRAND_CONFIG, formatCurrency } from '../../config/brand';
import { FilterSelect } from '../ui/FormControls';

const money = (value) => formatCurrency(value, { maximumFractionDigits: 2 });
const number = (value) => Number(value || 0).toLocaleString(BRAND_CONFIG.locale, { maximumFractionDigits: 2 });
const ranges = {
  today: 'Today',
  7: 'Last 7 days',
  30: 'Last 30 days',
  90: 'Last 90 days',
  year: 'This year',
  all: 'All time',
  custom: 'Custom dates',
};
const dateLabel = (time, hourly = false) =>
  new Intl.DateTimeFormat(BRAND_CONFIG.locale, {
    day: 'numeric',
    month: 'short',
    ...(hourly ? { hour: '2-digit', minute: '2-digit' } : { year: 'numeric' }),
  }).format(time);
const axisLabel = (time, hourly) =>
  new Intl.DateTimeFormat(BRAND_CONFIG.locale, {
    ...(hourly ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' }),
  }).format(time);

export default function RevenueTimeline({
  purchases = [],
  darkMode,
  title = 'Total Payment Revenue',
  defaultRange = 'all',
  accent = 'emerald',
  showPurchaseFilter = true,
  simpleLine = false,
  showBuyers = true,
  className = '',
}) {
  const [range, setRange] = useState(defaultRange);
  const colors =
    accent === 'amber'
      ? {
          line: '#f59e0b',
          strong: '#d97706',
          ring: 'rgba(245, 158, 11, 0.25)',
          pillBg: 'rgba(245, 158, 11, 0.12)',
          pillBorder: 'rgba(245, 158, 11, 0.28)',
          pillText: '#d97706',
        }
      : {
          line: '#10b981',
          strong: '#059669',
          ring: 'rgba(16, 185, 129, 0.25)',
          pillBg: 'rgba(16, 185, 129, 0.12)',
          pillBorder: 'rgba(16, 185, 129, 0.28)',
          pillText: '#059669',
        };

  const metric = 'revenue';
  const [pass, setPass] = useState('all');
  const gradientId = useId();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState(localDay(Date.now()));
  const [hover, setHover] = useState(null);
  const [pinned, setPinned] = useState(null);

  const timeline = useMemo(
    () => buildRevenueTimeline(purchases, { range, grouping: 'auto', pass, from, to }),
    [purchases, range, pass, from, to]
  );
  const passes = useMemo(() => [...new Set(purchases.map((p) => p.pass).filter(Boolean))].sort(), [purchases]);
  const reset = (setter) => (valOrEvent) => {
    const val = valOrEvent?.target ? valOrEvent.target.value : valOrEvent;
    setter(val);
    setHover(null);
    setPinned(null);
  };

  const rows = useMemo(() => [...timeline.buckets].reverse(), [timeline]);
  const total = timeline.payments.reduce((sum, p) => sum + Math.round(p.amount * 100), 0) / 100;
  const buyers = new Set(timeline.payments.map((p) => p.userId).filter(Boolean)).size;
  const activeIndex = hover ?? pinned ?? (rows.length ? 0 : null);
  const active = activeIndex !== null ? rows[activeIndex] : null;

  const maximum = rows.reduce((max, row) => Math.max(max, row[metric]), 0);
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(maximum / 4, 1)));
  const tickStep = Math.max(1, Math.ceil(maximum / 4 / magnitude) * magnitude);
  const yMax = tickStep * 4;

  const xPct = (i) => ((i + 0.5) / Math.max(rows.length, 1)) * 100;
  const yPct = (value) => Math.max(0, Math.min(100, (1 - value / yMax) * 100));
  const svgX = (i) => xPct(i) * 10;
  const svgY = (value) => yPct(value);

  const path = rows
    .map((row, i) => {
      if (!i) return `M ${svgX(i).toFixed(2)} ${svgY(row[metric]).toFixed(2)}`;
      if (!simpleLine) return `L ${svgX(i).toFixed(2)} ${svgY(row[metric]).toFixed(2)}`;
      const mid = (svgX(i - 1) + svgX(i)) / 2;
      return `C ${mid.toFixed(2)} ${svgY(rows[i - 1][metric]).toFixed(2)}, ${mid.toFixed(2)} ${svgY(row[metric]).toFixed(2)}, ${svgX(i).toFixed(2)} ${svgY(row[metric]).toFixed(2)}`;
    })
    .join(' ');

  const tickCount = Math.min(4, rows.length);
  const tickIndices = [...new Set(Array.from({ length: tickCount }, (_, i) => Math.round((i * (rows.length - 1)) / Math.max(1, tickCount - 1))))];

  const control = `min-w-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/35 ${
    darkMode ? 'border-gray-800 bg-[#181B26] text-gray-200 hover:bg-[#222736]' : 'border-gray-200/80 bg-[#f4f6f5] text-[#333] hover:bg-gray-200/70'
  }`;

  return (
    <section
      className={`min-w-0 flex flex-col justify-between rounded-[22px] sm:rounded-[26px] border p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[box-shadow,border-color] duration-200 hover:shadow-md ${
        darkMode ? 'bg-[#12141C] border-gray-800/80 hover:border-gray-700 text-white' : 'bg-white border-gray-100 hover:border-gray-200 text-slate-900'
      } ${className}`}
    >
      <div className="min-w-0 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] sm:text-[16px] font-semibold tracking-tight truncate">{title}</h3>
          <div className="flex items-center gap-1.5 shrink-0">
            {!simpleLine && showPurchaseFilter && (
              <FilterSelect
                ariaLabel="Plan filter"
                darkMode={darkMode}
                value={pass}
                onChange={reset(setPass)}
                options={[{ value: 'all', label: 'All plans' }, ...passes.map((name) => ({ value: name, label: name }))]}
              />
            )}
            <FilterSelect
              ariaLabel={`${title} date range`}
              darkMode={darkMode}
              value={range}
              onChange={reset(setRange)}
              options={Object.entries(ranges).map(([key, label]) => ({ value: key, label }))}
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <strong className="text-[28px] sm:text-[32px] font-bold leading-none tracking-tight tabular-nums">{money(total)}</strong>
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold shrink-0 tabular-nums"
              style={{
                color: darkMode ? colors.line : colors.pillText,
                backgroundColor: colors.pillBg,
                border: `1px solid ${colors.pillBorder}`,
              }}
            >
              {number(timeline.payments.length)} {timeline.payments.length === 1 ? 'payment' : 'payments'}
            </span>
          </div>
          <span className={`text-[10.5px] font-medium ${darkMode ? 'text-gray-400' : 'text-slate-400'}`}>
            Revenue ({BRAND_CONFIG.currencyCode}) &middot; {timeline.interval}
          </span>
        </div>

        {range === 'custom' && (
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <label className={`text-[10px] font-medium ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
              From
              <input
                type="date"
                value={from}
                max={to || localDay(Date.now())}
                onChange={reset(setFrom)}
                className={`mt-0.5 min-w-0 w-full rounded-lg border px-2 py-1 text-[10.5px] ${
                  darkMode ? 'border-gray-700 bg-[#181B26] text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              />
            </label>
            <label className={`text-[10px] font-medium ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>
              To
              <input
                type="date"
                value={to}
                min={from}
                max={localDay(Date.now())}
                onChange={reset(setTo)}
                className={`mt-0.5 min-w-0 w-full rounded-lg border px-2 py-1 text-[10.5px] ${
                  darkMode ? 'border-gray-700 bg-[#181B26] text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              />
            </label>
          </div>
        )}
      </div>

      {timeline.error ? (
        <p role="alert" className="my-auto py-8 text-center text-xs text-amber-600 dark:text-amber-400">
          {timeline.error}
        </p>
      ) : (
        <div className="mt-3 flex-1 flex flex-col justify-between min-h-0">
          <div className="flex-1 flex flex-col min-h-[135px]">
            <div className="flex-1 flex items-stretch min-h-[112px]">
              <div className={`w-[50px] sm:w-[56px] shrink-0 relative pr-2 select-none ${darkMode ? 'text-gray-400' : 'text-slate-500'}`} aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="absolute right-2 -translate-y-1/2 text-[10.5px] font-medium tabular-nums whitespace-nowrap leading-none"
                    style={{ top: `${(1 - i / 4) * 100}%` }}
                  >
                    {money(i * tickStep)}
                  </span>
                ))}
              </div>

              <div className="flex-1 min-w-0 relative select-none">
                <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`absolute left-0 right-0 ${
                        i === 0
                          ? darkMode
                            ? 'border-t border-slate-700/80'
                            : 'border-t border-slate-200'
                          : darkMode
                          ? 'border-t border-dashed border-slate-800'
                          : 'border-t border-dashed border-slate-200/80'
                      }`}
                      style={{ top: `${(1 - i / 4) * 100}%` }}
                    />
                  ))}
                </div>

                <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors.line} stopOpacity="0.24" />
                      <stop offset="65%" stopColor={colors.line} stopOpacity="0.06" />
                      <stop offset="100%" stopColor={colors.line} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {rows.length > 1 && (
                    <>
                      <path d={`${path} L ${svgX(rows.length - 1).toFixed(2)} 100 L ${svgX(0).toFixed(2)} 100 Z`} fill={`url(#${gradientId})`} />
                      <path d={path} fill="none" stroke={colors.line} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    </>
                  )}
                </svg>

                {activeIndex !== null && rows[activeIndex] && (
                  <div
                    className="absolute top-0 bottom-0 pointer-events-none border-l border-dashed transition-all duration-75"
                    style={{ left: `${xPct(activeIndex)}%`, borderColor: colors.line, opacity: 0.45 }}
                    aria-hidden="true"
                  />
                )}

                <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                  {rows.map((row, i) => {
                    const isActive = i === activeIndex;
                    const showDot = isActive || (!simpleLine && rows.length < 60);
                    if (!showDot) return null;
                    return (
                      <span
                        key={row.key}
                        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-75"
                        style={{
                          left: `${xPct(i)}%`,
                          top: `${yPct(row[metric])}%`,
                          width: isActive ? '10px' : '5px',
                          height: isActive ? '10px' : '5px',
                          backgroundColor: isActive ? colors.strong : colors.line,
                          border: isActive ? `2px solid ${darkMode ? '#12141C' : '#ffffff'}` : 'none',
                          boxShadow: isActive ? `0 0 0 4px ${colors.ring}` : 'none',
                          zIndex: isActive ? 20 : 10,
                        }}
                      />
                    );
                  })}
                </div>

                <div className="relative z-10 flex w-full h-full">
                  {rows.map((row, i) => {
                    const isActive = i === activeIndex;
                    return (
                      <button
                        key={row.key}
                        type="button"
                        onMouseEnter={() => setHover(i)}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => setPinned(pinned === i ? null : i)}
                        className="flex-1 h-full cursor-crosshair focus:outline-none transition-colors duration-75"
                        style={{ backgroundColor: isActive ? `${colors.line}12` : 'transparent' }}
                        title={`${dateLabel(row.start, timeline.interval === 'hour')} · ${money(row.revenue)}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex mt-1.5 h-4 shrink-0" aria-hidden="true">
              <div className="w-[50px] sm:w-[56px] shrink-0" />
              <div className="flex-1 min-w-0 relative">
                {tickIndices.map((i) => {
                  const isFirst = i === 0;
                  const isLast = i === rows.length - 1;
                  const label = axisLabel(rows[i].key, timeline.interval === 'hour');
                  return (
                    <span
                      key={i}
                      className={`absolute text-[10.5px] font-medium whitespace-nowrap ${darkMode ? 'text-gray-400' : 'text-slate-500'} ${
                        isFirst ? 'left-0' : isLast ? 'right-0' : '-translate-x-1/2'
                      }`}
                      style={!isFirst && !isLast ? { left: `${xPct(i)}%` } : undefined}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className={`mt-2 flex min-h-[34px] items-center gap-2 rounded-xl px-3 py-1.5 text-[11px] shrink-0 ${
              darkMode ? 'bg-[#181B26]/90 text-gray-200' : 'bg-slate-50 text-slate-800'
            }`}
          >
            {active && (
              <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className={darkMode ? 'text-gray-400' : 'text-slate-500'}>{dateLabel(active.start, timeline.interval === 'hour')}</span>
                <strong className="tabular-nums font-bold">{money(active.revenue)}</strong>
                <span className={darkMode ? 'text-gray-400' : 'text-slate-500'}>
                  {active.transactions} {active.transactions === 1 ? 'payment' : 'payments'}
                  {showBuyers ? ` · ${active.buyers} ${active.buyers === 1 ? 'customer' : 'customers'}` : ''}
                </span>
              </div>
            )}
            {pinned !== null && (
              <button
                type="button"
                aria-label="Clear selected interval"
                onClick={() => {
                  setPinned(null);
                  setHover(null);
                }}
                className="shrink-0 p-1 rounded-full text-slate-400 hover:text-emerald-600 cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div
            className={`mt-2.5 pt-2.5 border-t flex flex-wrap justify-between gap-1 text-[11px] shrink-0 ${
              darkMode ? 'border-gray-800/80 text-gray-400' : 'border-slate-100 text-slate-500'
            }`}
          >
            <span>
              {showBuyers ? `${number(buyers)} ${buyers === 1 ? 'customer' : 'customers'} · ` : ''}
              avg {money(timeline.payments.length ? total / timeline.payments.length : 0)}
            </span>
            <span>Settled transactions</span>
          </div>
        </div>
      )}
    </section>
  );
}
