import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, AlertCircle, XCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const TOAST_THEMES = {
  success: { Icon: CheckCircle2, color: 'text-emerald-500', action: 'text-emerald-600 dark:text-emerald-400' },
  warning: { Icon: AlertCircle, color: 'text-amber-500', action: 'text-amber-600 dark:text-amber-400' },
  error: { Icon: XCircle, color: 'text-rose-500', action: 'text-rose-600 dark:text-rose-400' },
  info: { Icon: Info, color: 'text-sky-500', action: 'text-sky-600 dark:text-sky-400' },
};

const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_IN = [0.4, 0, 1, 1];

const ToastItem = ({ toast, onRemove }) => {
  const reduceMotion = useReducedMotion();
  const duration = toast.duration || 4200;
  const theme = TOAST_THEMES[toast.type] || TOAST_THEMES.info;
  const { Icon } = theme;

  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(duration);
  const startRef = useRef(0);
  const timerRef = useRef(null);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    clearTimeout(timerRef.current);
    onRemove(toast.id);
  }, [onRemove, toast.id]);

  useEffect(() => {
    if (paused) return undefined;
    startRef.current = Date.now();
    timerRef.current = setTimeout(dismiss, remainingRef.current);
    return () => {
      clearTimeout(timerRef.current);
      remainingRef.current = Math.max(300, remainingRef.current - (Date.now() - startRef.current));
    };
  }, [paused, dismiss]);

  return (
    <motion.li
      layout={!reduceMotion}
      role={toast.type === 'error' ? 'alert' : 'status'}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: '110%' }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE_OUT } }}
      exit={
        reduceMotion
          ? { opacity: 0, transition: { duration: 0.15 } }
          : { opacity: 0, x: '110%', transition: { duration: 0.3, ease: EASE_IN } }
      }
      transition={{ layout: { duration: 0.3, ease: EASE_OUT } }}
      drag={reduceMotion ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0, right: 0.8 }}
      dragSnapToOrigin
      onDragEnd={(_, info) => {
        if (info.offset.x > 90 || info.velocity.x > 450) dismiss();
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3.5 shadow-lg shadow-zinc-900/[0.08] dark:border-zinc-800 dark:bg-[#16171C] dark:shadow-black/40"
    >
      <Icon className={`mt-px h-5 w-5 shrink-0 ${theme.color}`} strokeWidth={2} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-5 text-zinc-900 dark:text-zinc-100">{toast.title}</p>
        {toast.message && (
          <p className="mt-0.5 break-words text-[13px] leading-5 text-zinc-500 dark:text-zinc-400">{toast.message}</p>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close notification"
        className="-mr-1 shrink-0 rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
      >
        <X className="h-4 w-4" strokeWidth={2} />
      </button>
    </motion.li>
  );
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useApp();

  return (
    <ol
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-[9999] flex flex-col gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:w-[360px]"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {(toasts || []).map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </AnimatePresence>
    </ol>
  );
};

export default ToastContainer;
