import React, { useRef, useEffect, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Reusable Switch / Toggle Pill
 */
export function ToggleSwitch({ checked = false, onChange, label, description, darkMode = false, disabled = false }) {
  return (
    <label className={`flex items-center justify-between gap-3 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} select-none`}>
      {(label || description) && (
        <div className="min-w-0">
          {label && <p className={`text-[12.5px] font-semibold truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>{label}</p>}
          {description && <p className={`text-[11px] truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange?.(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer ${
          checked
            ? 'bg-emerald-500 border-emerald-500'
            : darkMode
            ? 'bg-[#181B26] border-gray-700'
            : 'bg-gray-200 border-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

/**
 * Spring-Animated Sliding Segmented Control
 */
export function SegmentedControl({ options = [], value, onChange, darkMode = false, className = '' }) {
  const tabRefs = useRef({});
  const [slider, setSlider] = useState({ left: 3, width: 0, opacity: 0 });

  useEffect(() => {
    const update = () => {
      const el = tabRefs.current[value];
      if (el) setSlider({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1 });
    };
    update();
    const t = setTimeout(update, 35);
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', update);
    };
  }, [value, options.length]);

  return (
    <div
      className={`relative inline-flex items-center p-0.5 rounded-full border shrink-0 overflow-x-auto no-scrollbar ${
        darkMode ? 'bg-[#0C0D12] border-[#222634]' : 'bg-gray-100 border-gray-200/80'
      } ${className}`}
    >
      <div
        className={`absolute top-0.5 bottom-0.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${
          darkMode ? 'bg-[#181B26] border border-white/10 shadow-sm' : 'bg-white border border-black/[0.06] shadow-sm'
        }`}
        style={{ left: `${slider.left}px`, width: `${slider.width}px`, opacity: slider.opacity }}
      />

      {options.map((opt) => {
        const isActive = value === opt.id;
        return (
          <button
            key={opt.id}
            ref={(el) => (tabRefs.current[opt.id] = el)}
            type="button"
            onClick={() => onChange?.(opt.id)}
            className={`relative z-10 h-[26px] px-2.5 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              isActive
                ? 'text-gray-950 dark:text-white'
                : darkMode
                ? 'text-gray-400 hover:text-gray-200'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                  isActive
                    ? opt.tone === 'danger'
                      ? 'bg-rose-500/15 text-rose-700 dark:bg-rose-500/25 dark:text-rose-300'
                      : 'bg-black/10 text-gray-950 dark:bg-white/15 dark:text-white'
                    : 'bg-black/5 dark:bg-white/10 text-gray-400'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Custom Theme-Aware Popover Select (replaces native browser <select> everywhere)
 */
export function FilterSelect({
  value,
  options = [],
  onChange,
  icon = null,
  darkMode = false,
  align = 'right',
  variant = 'pill', // 'pill' | 'field'
  className = '',
  buttonClassName = '',
  ariaLabel = 'Select option',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const normalized = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const selected = normalized.find((o) => o.value === value) || normalized[0];

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const triggerStyles =
    variant === 'field'
      ? `w-full h-[38px] rounded-xl px-3 border justify-between text-[12px] font-medium ${
          darkMode
            ? 'bg-[#161822] border-gray-800 text-white hover:border-gray-700'
            : 'bg-gray-50 border-gray-200 text-gray-900 hover:border-gray-300'
        }`
      : `h-[30px] px-3 rounded-full border gap-1.5 text-[11px] font-semibold whitespace-nowrap ${
          darkMode
            ? 'bg-[#161822] border-gray-800 text-gray-200 hover:bg-[#1E2230] hover:border-gray-700'
            : 'bg-gray-50 border-gray-200/90 text-gray-700 hover:bg-gray-100 hover:border-gray-300'
        }`;

  return (
    <div ref={ref} className={`relative inline-block shrink-0 ${variant === 'field' ? 'w-full' : ''} ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center transition-all cursor-pointer ${triggerStyles} ${buttonClassName}`}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          {icon && <span className="text-gray-400 shrink-0">{icon}</span>}
          <span className="truncate">{selected?.label || ''}</span>
        </span>
        <ChevronDown
          size={12}
          className={`text-gray-400 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className={`absolute ${align === 'left' ? 'left-0' : 'right-0'} top-full mt-1.5 min-w-[165px] w-max max-w-[240px] rounded-2xl border p-1.5 shadow-2xl z-50 backdrop-blur-xl ${
            darkMode
              ? 'bg-[#12141C]/95 border-[#222634] text-white shadow-black/70'
              : 'bg-white/95 border-gray-200 text-gray-900 shadow-gray-300/50'
          }`}
        >
          <div className="space-y-0.5 max-h-[220px] overflow-y-auto custom-scrollbar">
            {normalized.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange?.(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-[11.5px] font-medium flex items-center justify-between gap-2 cursor-pointer text-left transition-colors ${
                    isSelected
                      ? darkMode
                        ? 'bg-white text-black font-bold'
                        : 'bg-black text-white font-semibold'
                      : darkMode
                      ? 'text-gray-300 hover:bg-[#1E2230] hover:text-white'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-black'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check size={12} strokeWidth={2.6} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
