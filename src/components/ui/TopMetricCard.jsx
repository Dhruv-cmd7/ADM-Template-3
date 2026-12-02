import React from 'react';
import { TrendingUp } from 'lucide-react';

export default function TopMetricCard({
  title,
  badge = null,
  value,
  subValue = null,
  trend = null,
  subtext = null,
  icon = null,
  accent = 'emerald',
  darkMode = false,
  onClick = null,
  isActive = false,
  className = '',
}) {
  const accentStyles = {
    emerald: {
      iconBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
      trendText: 'text-emerald-600 dark:text-emerald-400',
    },
    gold: {
      iconBg: 'bg-black/10 text-gray-950 dark:bg-white/10 dark:text-white',
      trendText: 'text-gray-950 dark:text-white font-semibold',
    },
    amber: {
      iconBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
      trendText: 'text-amber-600 dark:text-amber-400',
    },
    sky: {
      iconBg: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
      trendText: 'text-sky-600 dark:text-sky-400',
    },
    purple: {
      iconBg: 'bg-purple-500/15 text-purple-700 dark:text-purple-400',
      trendText: 'text-purple-600 dark:text-purple-400',
    },
    rose: {
      iconBg: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
      trendText: 'text-rose-600 dark:text-rose-400',
    },
    gray: {
      iconBg: 'bg-gray-500/15 text-gray-700 dark:text-gray-400',
      trendText: 'text-gray-600 dark:text-gray-400',
    },
  };

  const style = accentStyles[accent] || accentStyles.emerald;
  const defaultIcon = icon || <TrendingUp size={10} strokeWidth={2.6} />;

  return (
    <div
      onClick={onClick}
      className={`rounded-[18px] p-4 flex flex-col justify-between min-w-0 border transition-all duration-200 ${
        isActive
          ? darkMode
            ? 'bg-[#181B26] border-white/80 shadow-[0_4px_20px_rgba(255,255,255,0.08)] ring-1 ring-white/20 text-white'
            : 'bg-white border-black shadow-[0_4px_16px_rgba(0,0,0,0.08)] ring-1 ring-black/10 text-gray-900'
          : darkMode
          ? 'bg-[#12141C] text-white border-[#222634] hover:border-[#32384a] shadow-[0_1px_4px_rgba(0,0,0,0.2)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.3)] hover:translate-y-[-1px]'
          : 'bg-white text-gray-900 border-gray-200/60 hover:border-gray-300 shadow-[0_1px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.04)] hover:translate-y-[-1px]'
      } ${onClick ? 'cursor-pointer select-none' : ''} ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className={`text-[12px] font-medium tracking-tight truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {title}
          </span>
          {badge && <div className="shrink-0 flex items-center">{badge}</div>}
        </div>

        <div className="mt-2 mb-1 flex items-baseline gap-2 min-w-0">
          <span className={`text-[23px] sm:text-[25px] xl:text-[27px] font-bold tracking-[-0.03em] leading-tight truncate ${darkMode ? 'text-white' : 'text-gray-950'}`}>
            {value}
          </span>
          {subValue && (
            <span className="text-[11px] font-medium truncate text-gray-400 dark:text-gray-500">
              {subValue}
            </span>
          )}
        </div>
      </div>

      {(trend || subtext || icon) && (
        <div className="mt-2.5 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between gap-1 text-[11px]">
          <div className="flex items-center gap-1.5 truncate">
            <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${style.iconBg}`}>
              {defaultIcon}
            </div>
            {trend && <span className={`font-semibold ${style.trendText}`}>{trend}</span>}
            {subtext && (
              <span className="text-gray-400 dark:text-gray-500 truncate">
                {trend ? `• ${subtext}` : subtext}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
