import React from 'react';
import { AlertTriangle, WifiOff, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while loading this section. Please try again.',
  onRetry,
  retrying = false,
  darkMode = true,
  isOffline = false,
  compact = false,
  className = '',
}) {
  const Icon = isOffline ? WifiOff : AlertTriangle;

  if (compact) {
    return (
      <div
        role="alert"
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
          darkMode
            ? 'border-rose-500/25 bg-rose-950/20 text-rose-200'
            : 'border-rose-200 bg-rose-50 text-rose-800'
        } ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon size={16} className="shrink-0 text-rose-500" />
          <div className="min-w-0">
            <p className="font-semibold truncate">{title}</p>
            {message && (
              <p className={`text-[11px] truncate ${darkMode ? 'text-rose-300/80' : 'text-rose-700/80'}`}>
                {message}
              </p>
            )}
          </div>
        </div>
        {typeof onRetry === 'function' && (
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
              darkMode
                ? 'bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 border border-rose-500/30'
                : 'bg-white text-rose-700 hover:bg-rose-100 border border-rose-200 shadow-sm'
            }`}
          >
            <RefreshCw size={12} className={retrying ? 'animate-spin' : ''} />
            <span>{retrying ? 'Retrying...' : 'Retry'}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center text-center rounded-[22px] border px-6 py-12 my-2 ${
        darkMode
          ? 'bg-[#12141C] border-gray-800/80 text-zinc-100'
          : 'bg-white border-gray-200/80 text-gray-900 shadow-sm'
      } ${className}`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 border ${
          darkMode ? 'bg-rose-500/10 border-rose-500/25 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-600'
        }`}
      >
        <Icon size={22} />
      </div>
      <h3 className="text-sm font-semibold tracking-tight mb-1">{title}</h3>
      <p className={`text-xs max-w-md leading-relaxed mb-4 ${darkMode ? 'text-zinc-400' : 'text-gray-500'}`}>
        {message}
      </p>
      {typeof onRetry === 'function' && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer active:scale-95 disabled:opacity-60 ${
            darkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-neutral-800'
          }`}
        >
          <RefreshCw size={13} className={retrying ? 'animate-spin' : ''} />
          <span>{retrying ? 'Retrying...' : 'Try Again'}</span>
        </button>
      )}
    </div>
  );
}
