import React from 'react';
import { BRAND_CONFIG } from '../../config/brand';

export default function BrandLogo({ darkMode = true, compact = false, onClick, className = '' }) {
  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? 'cursor-pointer active:scale-95 transition-transform' : ''} ${className}`}
      title={`${BRAND_CONFIG.appName} ${BRAND_CONFIG.appSubtitle}`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-sm ${
          darkMode
            ? 'bg-[#181B26] border-white/10 text-white'
            : 'bg-[#121316] border-black/10 text-white'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 18V6L12 13L19 6V18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="18" r="1.8" fill="#E5A93C" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none min-w-0">
          <span className={`text-[15px] font-extrabold tracking-tight truncate ${darkMode ? 'text-white' : 'text-[#0d0d0d]'}`}>
            {BRAND_CONFIG.appName}
          </span>
          <span className={`text-[9px] font-mono tracking-[0.2em] uppercase mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {BRAND_CONFIG.appSubtitle}
          </span>
        </div>
      )}
    </div>
  );
}
