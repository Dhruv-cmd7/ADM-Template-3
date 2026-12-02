import React, { useId, useMemo, useRef, useState } from 'react';
import { BRAND_CONFIG } from '../../config/brand';

export const ACCENTS = {
  emerald: { stroke: '#10b981', text: '#10b981', fill: 'rgba(16, 185, 129, 0.18)', bg: 'rgba(16, 185, 129, 0.1)' },
  rose: { stroke: '#f43f5e', text: '#f43f5e', fill: 'rgba(244, 63, 94, 0.18)', bg: 'rgba(244, 63, 94, 0.1)' },
  violet: { stroke: '#8b5cf6', text: '#a78bfa', fill: 'rgba(139, 92, 246, 0.18)', bg: 'rgba(139, 92, 246, 0.1)' },
  amber: { stroke: '#f59e0b', text: '#fbbf24', fill: 'rgba(245, 158, 11, 0.18)', bg: 'rgba(245, 158, 11, 0.1)' },
  neutral: { stroke: '#94a3b8', text: '#94a3b8', fill: 'rgba(148, 163, 184, 0.18)', bg: 'rgba(148, 163, 184, 0.1)' },
  cyan: { stroke: '#06b6d4', text: '#22d3ee', fill: 'rgba(6, 182, 212, 0.18)', bg: 'rgba(6, 182, 212, 0.1)' },
  primary: { stroke: '#6366f1', text: '#818cf8', fill: 'rgba(99, 102, 241, 0.2)', bg: 'rgba(99, 102, 241, 0.1)' },
};

export const SERIES_COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#06b6d4', '#ec4899', '#f97316'];

export function formatCompact(value, isCurrency = false) {
  if (value === null || value === undefined) return '';
  const num = typeof value === 'number' ? value : Number(value);
  if (isNaN(num)) return String(value);

  const abs = Math.abs(num);
  const prefix = isCurrency ? BRAND_CONFIG.currencySymbol : '';

  if (abs >= 1_000_000_000) return prefix + (num / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
  if (abs >= 1_000_000) return prefix + (num / 1_000_000).toFixed(2).replace(/\.00$/, '').replace(/(\.[1-9])0$/, '$1') + 'M';
  if (abs >= 1_000) return prefix + (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'k';
  return prefix + num.toLocaleString(BRAND_CONFIG.locale);
}

function getBezierPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const midX = (p1.x + p2.x) / 2;
    d += ` C ${midX.toFixed(2)} ${p1.y.toFixed(2)}, ${midX.toFixed(2)} ${p2.y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function getYOnSeries(points, cursorX) {
  if (!points || points.length === 0) return 0;
  if (points.length === 1) return points[0].y;
  if (cursorX <= points[0].x) return points[0].y;
  if (cursorX >= points[points.length - 1].x) return points[points.length - 1].y;

  let i = 0;
  for (let j = 0; j < points.length - 1; j++) {
    if (cursorX >= points[j].x && cursorX <= points[j + 1].x) {
      i = j;
      break;
    }
  }

  const p1 = points[i];
  const p2 = points[i + 1];
  const spanX = p2.x - p1.x;
  if (spanX <= 0) return p1.y;

  const target = Math.max(0, Math.min(1, (cursorX - p1.x) / spanX));
  let t = target;
  for (let k = 0; k < 5; k++) {
    const xVal = 1.5 * t - 1.5 * t * t + t * t * t;
    const dx = 1.5 - 3 * t + 3 * t * t;
    if (Math.abs(dx) < 1e-6) break;
    t = Math.max(0, Math.min(1, t - (xVal - target) / dx));
  }

  const smoothY = 3 * t * t - 2 * t * t * t;
  return p1.y + (p2.y - p1.y) * smoothY;
}

export function MetricChart({
  series = [],
  view = 'curve',
  defaultIndex,
  hoverIndex: controlledHoverIndex,
  valueFormatter = (v) => String(v),
  dateFormatter = (d) => String(d),
  yAxisFormatter,
  showDots = false,
  showGrid = true,
  showAxes = false,
  renderTooltip = true,
  onHoverChange,
  className = '',
}) {
  const chartId = useId().replace(/:/g, '');
  const containerRef = useRef(null);
  const [internalHoverIndex, setInternalHoverIndex] = useState(null);
  const [cursorX, setCursorX] = useState(null);

  const hoverIndex = controlledHoverIndex !== undefined ? controlledHoverIndex : internalHoverIndex;
  const primarySeries = series[0];
  const pointCount = primarySeries?.data?.length ?? 0;
  const lastIndex = Math.max(0, pointCount - 1);
  const activeIndex =
    hoverIndex !== null ? hoverIndex : defaultIndex !== undefined ? Math.min(defaultIndex, lastIndex) : lastIndex;

  const { minVal, tickStep, range } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    series.forEach((s) => {
      s.data?.forEach((pt) => {
        if (pt.value < min) min = pt.value;
        if (pt.value > max) max = pt.value;
      });
    });
    if (min === Infinity) min = 0;
    if (max === -Infinity) max = 10;

    const baseMin = Math.min(0, min);
    const positiveMax = Math.max(0, max - baseMin);
    if (showAxes) {
      const magnitude = 10 ** Math.floor(Math.log10(Math.max(positiveMax / 4, 1)));
      const step = Math.max(1, Math.ceil(positiveMax / 4 / magnitude) * magnitude);
      const topMax = baseMin + step * 4;
      return { minVal: baseMin, tickStep: step, range: Math.max(1, topMax - baseMin) };
    }
    const r = Math.max(1, (max - baseMin) * 1.15);
    return { minVal: baseMin, tickStep: r / 4, range: r };
  }, [series, showAxes]);

  const SVG_W = 1000;
  const SVG_H = 100;

  const mappedSeries = useMemo(() => {
    return series.map((s, sIdx) => {
      const dataLen = s.data?.length ?? 0;
      const points = (s.data || []).map((pt, i) => {
        const xPct = dataLen > 1 ? (i / (dataLen - 1)) * 100 : 50;
        const yPct = Math.max(0, Math.min(100, (1 - (pt.value - minVal) / range) * 100));
        return { x: xPct * 10, y: yPct, xPct, yPct, value: pt.value, date: pt.date, original: pt };
      });

      const lineD = getBezierPath(points);
      const firstPt = points[0];
      const lastPt = points[points.length - 1];
      const areaD =
        points.length >= 2 ? `${lineD} L ${lastPt.x.toFixed(2)} ${SVG_H} L ${firstPt.x.toFixed(2)} ${SVG_H} Z` : '';

      return { ...s, points, lineD, areaD, color: s.color || SERIES_COLORS[sIdx % SERIES_COLORS.length] };
    });
  }, [series, minVal, range]);

  const activePoints = useMemo(() => {
    return mappedSeries
      .map((s) => ({ name: s.name, color: s.color, point: s.points[activeIndex] }))
      .filter((item) => item.point);
  }, [mappedSeries, activeIndex]);

  const primaryActivePoint = activePoints[0]?.point;
  const isHovering = hoverIndex !== null;
  const activeSvgX =
    isHovering && cursorX !== null && view === 'curve' ? cursorX : primaryActivePoint ? primaryActivePoint.x : 0;
  const leftPct = (activeSvgX / SVG_W) * 100;
  const activeDate = primaryActivePoint?.date;

  const notifyHover = (idx, cX) => {
    if (idx === null) {
      onHoverChange?.(null);
      return;
    }
    const pts = mappedSeries
      .map((s) => ({ name: s.name, color: s.color, point: s.points[idx], value: s.points[idx]?.value }))
      .filter((item) => item.point);
    const pPt = pts[0]?.point;
    const computedX = cX !== null && cX !== undefined ? cX : pPt ? pPt.x : 0;
    onHoverChange?.({
      index: idx,
      activePoints: pts,
      primaryPoint: pPt,
      date: pPt?.date,
      xPct: (computedX / SVG_W) * 100,
      yPct: pPt ? pPt.yPct : 50,
    });
  };

  const handlePointer = (clientX) => {
    if (!containerRef.current || pointCount < 2) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawX = relX * SVG_W;
    setCursorX(rawX);
    const idx = Math.min(pointCount - 1, Math.max(0, Math.round(relX * (pointCount - 1))));
    setInternalHoverIndex(idx);
    notifyHover(idx, rawX);
  };

  const primaryColor = primarySeries?.color || '#8b5cf6';
  const formatY = yAxisFormatter ?? ((v) => formatCompact(v));
  const xTickCount = Math.min(5, pointCount);
  const xTicks = useMemo(() => {
    if (pointCount <= 1) return pointCount === 1 ? [0] : [];
    return [...new Set(Array.from({ length: xTickCount }, (_, i) => Math.round((i * (pointCount - 1)) / Math.max(1, xTickCount - 1))))];
  }, [pointCount, xTickCount]);

  return (
    <div className={`relative h-full w-full flex flex-col select-none pointer-events-auto ${className}`}>
      <div className={`flex-1 flex items-stretch min-h-0 ${showAxes ? 'pt-2 px-3 sm:px-5' : 'pt-3 px-0'}`}>
        {showAxes && (
          <div className="w-[42px] sm:w-[48px] shrink-0 relative pr-2 text-muted-foreground select-none" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="absolute right-2 -translate-y-1/2 text-[10.5px] font-medium tabular-nums whitespace-nowrap leading-none"
                style={{ top: `${(1 - i / 4) * 100}%` }}
              >
                {formatY(minVal + i * tickStep)}
              </span>
            ))}
          </div>
        )}

        <div
          ref={containerRef}
          onMouseMove={(e) => {
            e.stopPropagation();
            handlePointer(e.clientX);
          }}
          onMouseLeave={() => {
            setCursorX(null);
            setInternalHoverIndex(null);
            notifyHover(null);
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) handlePointer(e.touches[0].clientX);
          }}
          onTouchEnd={() => {
            setCursorX(null);
            setInternalHoverIndex(null);
            notifyHover(null);
          }}
          className="relative flex-1 min-w-0 cursor-crosshair"
        >
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {(showAxes ? [0, 1, 2, 3, 4] : [0, 2, 4]).map((i) => (
                <div
                  key={i}
                  className={`absolute left-0 right-0 ${
                    i === 0 ? 'border-t border-foreground/[0.08]' : 'border-t border-dashed border-foreground/[0.06]'
                  }`}
                  style={{ top: `${(1 - i / 4) * 100}%` }}
                />
              ))}
            </div>
          )}

          <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} preserveAspectRatio="none" className="h-full w-full overflow-visible pointer-events-none" aria-hidden="true">
            <defs>
              {mappedSeries.map((s, idx) => {
                const gradId = `chart-grad-${chartId}-${idx}`;
                return (
                  <linearGradient key={gradId} id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity="0.24" />
                    <stop offset="60%" stopColor={s.color} stopOpacity="0.06" />
                    <stop offset="100%" stopColor={s.color} stopOpacity="0.0" />
                  </linearGradient>
                );
              })}
            </defs>

            {view === 'curve' ? (
              <>
                {mappedSeries.map((s, idx) => (
                  <path key={`area-${idx}`} d={s.areaD} fill={`url(#chart-grad-${chartId}-${idx})`} />
                ))}
                {mappedSeries.map((s, idx) => (
                  <path
                    key={`line-${idx}`}
                    d={s.lineD}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </>
            ) : (
              <g>
                {Array.from({ length: pointCount }).map((_, ptIdx) => {
                  const isCurrent = ptIdx === activeIndex;
                  const slotW = SVG_W / Math.max(1, pointCount);
                  const centerX = ptIdx * slotW + slotW / 2;
                  const numSeries = mappedSeries.length;
                  const totalBarW = Math.max(8, Math.min(36, slotW * 0.62));
                  const singleBarW = totalBarW / numSeries;

                  return (
                    <g key={`bar-group-${ptIdx}`}>
                      {mappedSeries.map((s, sIdx) => {
                        const pt = s.points[ptIdx];
                        if (!pt) return null;
                        const barH = Math.max(1.5, SVG_H - pt.y);
                        const barX = centerX - totalBarW / 2 + sIdx * singleBarW;
                        return (
                          <rect
                            key={`bar-${sIdx}-${ptIdx}`}
                            x={barX}
                            y={pt.y}
                            width={Math.max(3, singleBarW - (numSeries > 1 ? 3 : 0))}
                            height={barH}
                            rx="2"
                            fill={s.color}
                            fillOpacity={isCurrent ? 1 : hoverIndex !== null ? 0.3 : 0.55}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </g>
            )}
          </svg>

          {hoverIndex !== null && view === 'curve' && (
            <div
              className="absolute top-0 bottom-0 pointer-events-none border-l border-dashed"
              style={{ left: `${leftPct}%`, borderColor: primaryColor, opacity: 0.4 }}
              aria-hidden="true"
            />
          )}

          {(hoverIndex !== null || showDots) && view === 'curve' && (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {mappedSeries.map((s, idx) => {
                const dotY =
                  isHovering && cursorX !== null ? getYOnSeries(s.points, activeSvgX) : s.points[activeIndex]?.y ?? 0;
                return (
                  <span
                    key={`dot-${idx}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      left: `${leftPct}%`,
                      top: `${dotY}%`,
                      width: '9px',
                      height: '9px',
                      backgroundColor: s.color,
                      border: '2px solid #ffffff',
                      boxShadow: `0 0 0 4px ${s.color}38`,
                    }}
                  />
                );
              })}
            </div>
          )}

          {renderTooltip && hoverIndex !== null && primaryActivePoint && (
            <div
              className="absolute z-30 pointer-events-none rounded-xl border border-gray-200/90 dark:border-gray-800 bg-white/95 dark:bg-[#12141C]/95 px-3 py-2 text-xs shadow-[0_8px_20px_-4px_rgba(0,0,0,0.14)] backdrop-blur-md text-gray-900 dark:text-gray-100 min-w-[136px]"
              style={{
                left: leftPct > 55 ? `calc(${leftPct}% - 14px)` : `calc(${leftPct}% + 14px)`,
                top: '6px',
                transform: leftPct > 55 ? 'translateX(-100%)' : 'translateX(0%)',
              }}
            >
              {activeDate && (
                <div className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 mb-1.5 whitespace-nowrap flex items-center justify-between border-b border-gray-100 dark:border-gray-800/80 pb-1">
                  <span>{dateFormatter(activeDate)}</span>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
                </div>
              )}
              <div className="flex flex-col gap-1.5">
                {activePoints.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate text-gray-600 dark:text-gray-300 font-medium text-[10.5px]">{item.name}</span>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white shrink-0 font-mono text-[11px]">
                      {valueFormatter(item.point.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showAxes && pointCount > 0 && (
        <div className="flex h-5 shrink-0 px-3 sm:px-5 pt-1" aria-hidden="true">
          <div className="w-[42px] sm:w-[48px] shrink-0" />
          <div className="flex-1 min-w-0 relative">
            {xTicks.map((idx) => {
              const label = dateFormatter(primarySeries.data[idx]?.date || '');
              const isFirst = idx === 0;
              const isLast = idx === pointCount - 1;
              const xPctPos = pointCount > 1 ? (idx / (pointCount - 1)) * 100 : 50;
              return (
                <span
                  key={idx}
                  className={`absolute text-[10px] font-medium text-muted-foreground whitespace-nowrap ${
                    isFirst ? 'left-0' : isLast ? 'right-0' : '-translate-x-1/2'
                  }`}
                  style={!isFirst && !isLast ? { left: `${xPctPos}%` } : undefined}
                >
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
