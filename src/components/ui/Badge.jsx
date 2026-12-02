import React from 'react';
import { Check, X, Tag, Pause, Play, Lock, ShieldCheck } from 'lucide-react';

/**
 * Universal Pill Badge System
 * Soft pastel pills in light mode & translucent tinted borders in dark mode.
 */
export const Badge = ({
  children,
  color = 'slate',
  variant = 'soft',
  size = 'xs',
  dot = false,
  pulse = false,
  icon = null,
  onRemove = null,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    xs: 'h-[20px] px-2 text-[10px] gap-1 font-semibold',
    sm: 'h-[22px] px-2.5 text-[10.5px] gap-1.5 font-medium',
    md: 'h-[26px] px-3 text-xs gap-1.5 font-medium',
    lg: 'h-[30px] px-3.5 text-sm gap-2 font-semibold',
  };

  const colorStyles = {
    emerald: {
      soft: 'bg-[#34D399] text-[#064E3B] border border-transparent dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30',
      solid: 'bg-emerald-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-emerald-700 border border-emerald-300 dark:text-emerald-300 dark:border-emerald-500/40',
      dot: 'bg-[#064E3B] dark:bg-emerald-400',
    },
    green: {
      soft: 'bg-[#86EFAC] text-[#166534] border border-transparent dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30',
      solid: 'bg-green-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-green-700 border border-green-300 dark:text-emerald-300 dark:border-emerald-500/40',
      dot: 'bg-[#166534] dark:bg-emerald-400',
    },
    amber: {
      soft: 'bg-[#FDE68A] text-[#854D0E] border border-transparent dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/30',
      solid: 'bg-amber-500 text-black font-semibold border border-transparent',
      outline: 'bg-transparent text-amber-800 border border-amber-300 dark:text-amber-300 dark:border-amber-500/40',
      dot: 'bg-[#854D0E] dark:bg-amber-400',
    },
    red: {
      soft: 'bg-[#FDA4AF] text-[#9F1239] border border-transparent dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-500/30',
      solid: 'bg-red-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-red-700 border border-red-300 dark:text-rose-300 dark:border-rose-500/40',
      dot: 'bg-[#9F1239] dark:bg-rose-400',
    },
    pink: {
      soft: 'bg-[#FECDD3] text-[#9F1239] border border-transparent dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-500/30',
      solid: 'bg-pink-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-pink-700 border border-pink-300 dark:text-pink-300 dark:border-pink-500/40',
      dot: 'bg-[#9F1239] dark:bg-pink-400',
    },
    purple: {
      soft: 'bg-[#C4B5FD] text-[#581C87] border border-transparent dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500/30',
      solid: 'bg-purple-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-purple-700 border border-purple-300 dark:text-purple-300 dark:border-purple-500/40',
      dot: 'bg-[#581C87] dark:bg-purple-400',
    },
    orange: {
      soft: 'bg-[#FED7AA] text-[#9A3412] border border-transparent dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-500/30',
      solid: 'bg-orange-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-orange-700 border border-orange-300 dark:text-orange-300 dark:border-orange-500/40',
      dot: 'bg-[#9A3412] dark:bg-orange-400',
    },
    sky: {
      soft: 'bg-[#BAE6FD] text-[#0369A1] border border-transparent dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/30',
      solid: 'bg-sky-600 text-white font-semibold border border-transparent',
      outline: 'bg-transparent text-sky-700 border border-sky-300 dark:text-sky-300 dark:border-sky-500/40',
      dot: 'bg-[#0369A1] dark:bg-sky-400',
    },
    gold: {
      soft: 'bg-black/5 text-gray-950 border border-black/10 dark:bg-white/10 dark:text-white dark:border-white/15',
      solid: 'bg-black text-white font-bold border border-transparent dark:bg-white dark:text-black',
      outline: 'bg-transparent text-black border border-black/30 dark:text-white dark:border-white/40',
      dot: 'bg-black dark:bg-white',
    },
    slate: {
      soft: 'bg-[#E2E8F0] text-[#475569] border border-transparent dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60',
      solid: 'bg-slate-700 text-white font-medium border border-transparent',
      outline: 'bg-transparent text-slate-600 border border-slate-300 dark:text-slate-400 dark:border-slate-700',
      dot: 'bg-[#475569] dark:bg-slate-400',
    },
  };

  const selectedColor = colorStyles[color] || colorStyles.slate;
  const selectedVariant = selectedColor[variant] || selectedColor.soft;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full leading-none shrink-0 transition-all duration-200 select-none ${sizeStyles[size]} ${selectedVariant} ${className}`}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {pulse && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${selectedColor.dot}`} />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${selectedColor.dot}`} />
        </span>
      )}
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-1 inline-flex items-center justify-center w-3.5 h-3.5 rounded-full hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer"
        >
          <span className="text-[11px] leading-none">×</span>
        </button>
      )}
    </span>
  );
};

export const StatusBadge = ({ status, className = '' }) => {
  const s = (status || '').toString().trim().toLowerCase();

  if (['published', 'active', 'live', 'available', 'paid', 'resolved'].includes(s)) {
    const label = s.charAt(0).toUpperCase() + s.slice(1);
    return (
      <span
        className={`h-[20px] min-w-[78px] px-2.5 rounded-full bg-[#34D399] text-[#064E3B] border border-transparent dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30 text-[10px] font-semibold inline-flex items-center justify-center gap-1 leading-none shrink-0 shadow-sm select-none ${className}`}
      >
        <Check size={9.5} strokeWidth={2.8} className="shrink-0" />
        <span className="tracking-tight">{label}</span>
      </span>
    );
  }

  if (s === 'review' || s === 'pending' || s === 'open') {
    const label = s === 'open' ? 'Open' : s === 'pending' ? 'Pending' : 'In Review';
    return (
      <span
        className={`h-[20px] min-w-[78px] px-2.5 rounded-full bg-[#FDE68A] text-[#854D0E] border border-transparent dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/30 text-[10px] font-semibold inline-flex items-center justify-center gap-1 leading-none shrink-0 shadow-sm select-none ${className}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#854D0E] dark:bg-amber-400 shrink-0 animate-pulse" />
        <span className="tracking-tight">{label}</span>
      </span>
    );
  }

  if (s === 'draft') {
    return (
      <span
        className={`h-[20px] min-w-[78px] px-2.5 rounded-full bg-[#E2E8F0] text-[#475569] border border-transparent dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60 text-[10px] font-semibold inline-flex items-center justify-center leading-none shrink-0 shadow-sm select-none ${className}`}
      >
        Draft
      </span>
    );
  }

  const label =
    s === 'suspended' ? 'Suspended' : s === 'refunded' ? 'Refunded' : s === 'paused' ? 'Paused' : 'Inactive';

  return (
    <span
      className={`h-[20px] min-w-[78px] px-2.5 rounded-full bg-[#FDA4AF] text-[#9F1239] border border-transparent dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-500/30 text-[10px] font-semibold inline-flex items-center justify-center gap-1 leading-none shrink-0 shadow-sm select-none ${className}`}
    >
      {s === 'paused' ? (
        <Pause size={8.5} strokeWidth={2.8} fill="currentColor" className="shrink-0" />
      ) : (
        <X size={9.5} strokeWidth={2.8} className="shrink-0" />
      )}
      <span className="tracking-tight">{label}</span>
    </span>
  );
};

export const PlanBadge = ({ plan = 'Free Tier', className = '' }) => {
  const p = String(plan).toLowerCase();
  let style =
    'bg-[#E2E8F0] text-[#475569] border border-transparent dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60';

  if (p.includes('enterprise')) {
    style = 'bg-[#C4B5FD] text-[#581C87] border border-transparent dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500/30';
  } else if (p.includes('growth') || p.includes('pro')) {
    style = 'bg-[#86EFAC] text-[#166534] border border-transparent dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30';
  } else if (p.includes('starter')) {
    style = 'bg-[#BAE6FD] text-[#0369A1] border border-transparent dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/30';
  }

  return (
    <span
      className={`h-[20px] px-2.5 rounded-full text-[10px] font-semibold inline-flex items-center justify-center leading-none shrink-0 shadow-sm select-none ${style} ${className}`}
    >
      {plan}
    </span>
  );
};

export const PromoCodeBadge = ({ code, className = '' }) => {
  if (!code) {
    return <span className="text-gray-300 dark:text-gray-600 font-medium text-[11px] select-none">—</span>;
  }
  return (
    <span
      className={`h-[20px] px-2 rounded-full bg-black/5 text-gray-950 border border-black/15 dark:bg-white/10 dark:text-white dark:border-white/20 text-[9.5px] font-mono font-bold tracking-wider inline-flex items-center gap-1 leading-none shrink-0 shadow-sm select-none ${className}`}
    >
      <Tag size={9.5} className="shrink-0" />
      <span>{code}</span>
    </span>
  );
};

export const RoleBadge = ({ role, label, className = '' }) => {
  const r = String(role || '').trim().toLowerCase();
  let bgClass = 'bg-[#E2E8F0] text-[#475569] border border-transparent dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60';
  let defaultLabel = 'Member';

  if (r === 'admin' || r === 'superadmin') {
    bgClass = 'bg-[#FDE68A] text-[#854D0E] border border-transparent dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/30';
    defaultLabel = 'Admin';
  } else if (r === 'editor') {
    bgClass = 'bg-[#C4B5FD] text-[#581C87] border border-transparent dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500/30';
    defaultLabel = 'Content Editor';
  } else if (r === 'finance') {
    bgClass = 'bg-[#BAE6FD] text-[#0369A1] border border-transparent dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/30';
    defaultLabel = 'Finance Lead';
  } else if (r === 'support') {
    bgClass = 'bg-[#FED7AA] text-[#9A3412] border border-transparent dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-500/30';
    defaultLabel = 'Support Lead';
  } else if (r === 'partner') {
    bgClass = 'bg-[#A7F3D0] text-[#065F46] border border-transparent dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30';
    defaultLabel = 'Partner';
  }

  return (
    <span
      className={`h-[20px] px-2.5 rounded-full text-[10px] font-semibold whitespace-nowrap inline-flex items-center justify-center leading-none shrink-0 shadow-sm select-none ${bgClass} ${className}`}
    >
      {label || defaultLabel}
    </span>
  );
};

export const StaffAvatar = ({ name, role, size = 'md', className = '' }) => {
  const r = String(role || '').trim().toLowerCase();
  let bgClass = 'bg-[#E2E8F0] text-[#475569] dark:bg-slate-800/60 dark:text-slate-300';

  if (r === 'admin') bgClass = 'bg-[#FDE68A] text-[#854D0E] dark:bg-amber-950/60 dark:text-amber-300';
  else if (r === 'editor') bgClass = 'bg-[#C4B5FD] text-[#581C87] dark:bg-purple-950/60 dark:text-purple-300';
  else if (r === 'finance') bgClass = 'bg-[#BAE6FD] text-[#0369A1] dark:bg-sky-950/60 dark:text-sky-300';
  else if (r === 'support') bgClass = 'bg-[#FED7AA] text-[#9A3412] dark:bg-orange-950/60 dark:text-orange-300';
  else if (r === 'partner') bgClass = 'bg-[#A7F3D0] text-[#065F46] dark:bg-emerald-950/60 dark:text-emerald-300';

  const sizeClass =
    size === 'sm'
      ? 'w-[24px] h-[24px] text-[10px]'
      : size === 'lg'
      ? 'w-[40px] h-[40px] text-[15px]'
      : 'w-[30px] h-[30px] text-[12px]';

  const initial = (name || 'U').trim().charAt(0).toUpperCase();

  return (
    <div
      className={`rounded-full shrink-0 flex items-center justify-center font-bold select-none leading-none shadow-sm ${sizeClass} ${bgClass} ${className}`}
      title={name}
    >
      {initial}
    </div>
  );
};

export const PermissionBadge = ({ permission, label, isFullAccess = false, className = '' }) => {
  if (isFullAccess || permission === 'all') {
    return (
      <span
        className={`h-[20px] px-2.5 rounded-full bg-[#E2E8F0] text-[#334155] dark:bg-[#1E2230] dark:text-[#CBD5E1] dark:border dark:border-white/15 text-[10px] font-semibold inline-flex items-center gap-1.5 leading-none shrink-0 shadow-sm select-none ${className}`}
      >
        <ShieldCheck size={10.5} strokeWidth={2.6} className="text-amber-600 dark:text-amber-400 shrink-0" />
        <span>Full Access</span>
      </span>
    );
  }

  const lower = String(permission || '').toLowerCase();
  let bgClass = 'bg-[#E2E8F0] text-[#475569] dark:bg-slate-800/60 dark:text-slate-300';
  if (lower.includes('overview')) bgClass = 'bg-[#FEF08A] text-[#854D0E] dark:bg-amber-950/60 dark:text-amber-300';
  else if (lower.includes('analytic') || lower.includes('user')) bgClass = 'bg-[#BAE6FD] text-[#0369A1] dark:bg-sky-950/60 dark:text-sky-300';
  else if (lower.includes('content')) bgClass = 'bg-[#C4B5FD] text-[#581C87] dark:bg-purple-950/60 dark:text-purple-300';
  else if (lower.includes('finance')) bgClass = 'bg-[#86EFAC] text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300';
  else if (lower.includes('enquir') || lower.includes('communicat')) bgClass = 'bg-[#FED7AA] text-[#9A3412] dark:bg-orange-950/60 dark:text-orange-300';

  const cleanLabel = label || String(permission).charAt(0).toUpperCase() + String(permission).slice(1);
  return (
    <span
      className={`h-[20px] px-2.5 rounded-full text-[10px] font-semibold whitespace-nowrap inline-flex items-center justify-center leading-none shrink-0 shadow-sm select-none ${bgClass} ${className}`}
    >
      {cleanLabel}
    </span>
  );
};

export const PriorityBadge = ({ priority = 1, showLabel = true, isLocked = false, className = '' }) => {
  const p = Number(priority) || 1;
  let bg = 'bg-[#E2E8F0] text-[#475569] dark:bg-slate-800/60 dark:text-slate-300';
  if (p === 1) bg = 'bg-black text-white font-bold dark:bg-white dark:text-black';
  else if (p === 2) bg = 'bg-[#C4B5FD] text-[#581C87] font-semibold dark:bg-purple-950/60 dark:text-purple-300';
  else if (p === 3) bg = 'bg-[#BAE6FD] text-[#0369A1] font-semibold dark:bg-sky-950/60 dark:text-sky-300';
  else if (p <= 5) bg = 'bg-[#86EFAC] text-[#166534] font-semibold dark:bg-emerald-950/60 dark:text-emerald-300';

  return (
    <span
      className={`h-[20px] ${showLabel ? 'px-2' : 'w-[20px]'} rounded-full text-[10.5px] font-bold leading-none inline-flex items-center justify-center gap-1 shrink-0 shadow-sm select-none ${bg} ${className}`}
    >
      <span>{p}</span>
      {isLocked && <Lock size={9} strokeWidth={2.8} />}
      {showLabel && <span className="opacity-90 font-semibold">{p === 1 ? 'Top' : 'Priority'}</span>}
    </span>
  );
};

export const StatusActionButton = ({
  isActive,
  onClick,
  activeLabel = 'Pause',
  inactiveLabel = 'Activate',
  darkMode = true,
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-[24px] h-[24px] rounded-full border flex items-center justify-center transition-all cursor-pointer ${
      isActive
        ? darkMode
          ? 'border-white/20 bg-white/10 text-white hover:bg-white/15'
          : 'border-black/20 bg-black/5 text-black hover:bg-black/10'
        : darkMode
        ? 'border-emerald-500/30 bg-[#161822] text-[#34D399] hover:bg-[#34D399]/15'
        : 'border-gray-200/90 bg-white text-emerald-600 hover:bg-emerald-50'
    } ${className}`}
    title={isActive ? activeLabel : inactiveLabel}
  >
    {isActive ? (
      <Pause size={11} strokeWidth={2.2} fill="currentColor" />
    ) : (
      <Play size={11} strokeWidth={2.2} className="translate-x-[0.5px]" fill="currentColor" />
    )}
  </button>
);

export const AutoGenerateBadgeButton = ({
  onClick,
  isGenerated = false,
  label = 'Auto-generate',
  generatedLabel = 'Generated & Copied',
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`h-[22px] px-2.5 rounded-full inline-flex items-center justify-center text-[10.5px] font-semibold leading-none shrink-0 transition-all duration-200 cursor-pointer select-none border shadow-sm active:scale-95 ${
      isGenerated
        ? 'bg-[#86EFAC] text-[#166534] border-transparent dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30'
        : 'bg-[#FEF3C7] text-[#854D0E] border-[#FDE68A] hover:bg-[#FDE68A] dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/30'
    } ${className}`}
  >
    {isGenerated ? generatedLabel : label}
  </button>
);

export default Badge;
