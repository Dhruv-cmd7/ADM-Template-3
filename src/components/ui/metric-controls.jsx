import React, { useEffect, useRef, useState } from 'react';
import { BarChart2, ChevronDown, Check } from 'lucide-react';

export function ViewToggle({ value = 'curve', onChange, className = '' }) {
  return (
    <div
      className={`inline-flex items-center rounded-full border border-border/70 bg-muted/40 p-0.5 backdrop-blur-sm shrink-0 ${className}`}
      role="group"
      aria-label="Chart view toggle"
    >
      <button
        type="button"
        onClick={() => onChange?.('curve')}
        title="Spline / Area curve view"
        aria-pressed={value === 'curve'}
        className={`flex h-5 w-5 items-center justify-center rounded-full transition-all cursor-pointer ${
          value === 'curve' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
          <path d="M3 17c3.5-8 6.5-8 10 0s6.5 8 8-4" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => onChange?.('bar')}
        title="Bar chart view"
        aria-pressed={value === 'bar'}
        className={`flex h-5 w-5 items-center justify-center rounded-full transition-all cursor-pointer ${
          value === 'bar' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <BarChart2 size={11.5} strokeWidth={2.2} />
      </button>
    </div>
  );
}

export function PeriodSelect({ value, options = [], onChange, accentText, compact = false, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const selectedOption = options.find((o) => o.label === value) || options[0];
  const rawLabel = selectedOption?.label || value;
  const displayLabel = compact ? rawLabel.replace(/^Past\s+/i, '') : rawLabel;

  return (
    <div ref={menuRef} className={`relative inline-block text-left shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-6 items-center gap-1 rounded-full border border-border/80 bg-card/90 px-2.5 text-[10.5px] sm:text-[11px] font-medium text-foreground hover:bg-muted/60 transition-colors cursor-pointer shadow-sm whitespace-nowrap"
      >
        <span>{displayLabel}</span>
        <ChevronDown
          size={10}
          strokeWidth={2}
          className={`text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1.5 min-w-[135px] rounded-2xl border border-border bg-card p-1 shadow-xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
          {options.map((opt) => {
            const isSelected = opt.label === value;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  onChange?.(opt);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[11.5px] font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={13} strokeWidth={2.5} style={{ color: accentText || 'currentColor' }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
