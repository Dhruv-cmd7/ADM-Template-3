import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon = null,
  title = 'No items found',
  description = 'Try adjusting your filters or create a new record.',
  actionLabel = null,
  onAction = null,
  darkMode = true,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center rounded-[22px] border px-6 py-12 ${
        darkMode ? 'bg-[#12141C] border-gray-800/80 text-white' : 'bg-white border-gray-100 text-gray-900 shadow-sm'
      } ${className}`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 border ${
          darkMode ? 'bg-[#181B26] border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-200 text-gray-400'
        }`}
      >
        {icon || <Inbox size={20} strokeWidth={1.8} />}
      </div>
      <h3 className="text-[13.5px] font-bold tracking-tight mb-1">{title}</h3>
      <p className={`text-[12px] max-w-sm leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-4 h-[34px] px-4 rounded-full text-[11.5px] font-bold cursor-pointer active:scale-95 transition-all ${
            darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-neutral-800'
          }`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
