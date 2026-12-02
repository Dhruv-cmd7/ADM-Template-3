import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, X, AlertTriangle, LogOut, Info, Loader2 } from 'lucide-react';
import {
  ErasingIllustration,
  WarningIllustration,
  LogoutIllustration,
  InfoIllustration,
  SuccessIllustration,
} from './AlertIllustrations';

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  darkMode = true,
  badgeText = null,
}) {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isProcessing) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const handleConfirmClick = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      await onConfirm?.();
    } finally {
      setIsProcessing(false);
    }
  };

  const renderIllustration = () => {
    switch (variant) {
      case 'warning':
        return <WarningIllustration className="w-24 h-16 sm:w-28 sm:h-20" />;
      case 'logout':
        return <LogoutIllustration className="w-24 h-16 sm:w-28 sm:h-20" />;
      case 'info':
      case 'primary':
        return <InfoIllustration className="w-24 h-16 sm:w-28 sm:h-20" />;
      case 'success':
        return <SuccessIllustration className="w-24 h-16 sm:w-28 sm:h-20" />;
      default:
        return <ErasingIllustration className="w-24 h-16 sm:w-28 sm:h-20" />;
    }
  };

  const renderTopBadge = () => {
    switch (variant) {
      case 'warning':
        return (
          <span className="h-[20px] px-2.5 rounded-full bg-[#FDE68A] text-[#854D0E] dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-semibold inline-flex items-center gap-1">
            <AlertTriangle size={9.5} strokeWidth={2.8} />
            <span>{badgeText || 'System Caution'}</span>
          </span>
        );
      case 'logout':
        return (
          <span className="h-[20px] px-2.5 rounded-full bg-[#FED7AA] text-[#9A3412] dark:bg-orange-950/60 dark:text-orange-300 text-[10px] font-semibold inline-flex items-center gap-1">
            <LogOut size={9.5} strokeWidth={2.8} />
            <span>{badgeText || 'Session Sign Out'}</span>
          </span>
        );
      case 'info':
      case 'primary':
        return (
          <span className="h-[20px] px-2.5 rounded-full bg-[#BAE6FD] text-[#0369A1] dark:bg-sky-950/60 dark:text-sky-300 text-[10px] font-semibold inline-flex items-center gap-1">
            <Info size={9.5} strokeWidth={2.8} />
            <span>{badgeText || 'Admin Notice'}</span>
          </span>
        );
      case 'success':
        return (
          <span className="h-[20px] px-2.5 rounded-full bg-[#34D399] text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-semibold inline-flex items-center gap-1">
            <Check size={9.5} strokeWidth={2.8} />
            <span>{badgeText || 'Action Verified'}</span>
          </span>
        );
      default:
        return (
          <span className="h-[20px] px-2.5 rounded-full bg-[#FDA4AF] text-[#9F1239] dark:bg-rose-950/60 dark:text-rose-300 text-[10px] font-semibold inline-flex items-center gap-1">
            <X size={9.5} strokeWidth={2.8} />
            <span>{badgeText || 'Permanent Action'}</span>
          </span>
        );
    }
  };

  const confirmClasses =
    variant === 'warning'
      ? 'bg-[#F59E0B] hover:bg-[#D97706] text-black'
      : variant === 'success'
      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
      : variant === 'info' || variant === 'primary'
      ? darkMode
        ? 'bg-white text-black hover:bg-gray-200'
        : 'bg-black text-white hover:bg-neutral-800'
      : 'bg-[#DC2626] hover:bg-[#B91C1C] text-white';

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={!isProcessing ? onClose : undefined} />
      <div
        className={`relative z-10 w-full max-w-[380px] rounded-[24px] p-6 border shadow-2xl text-center modal-card-animate ${
          darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
        }`}
      >
        <div className="mb-3 flex justify-center">{renderTopBadge()}</div>
        <div className="mb-3">{renderIllustration()}</div>
        <h3 className="text-[17px] font-bold tracking-tight mb-1.5">{title}</h3>
        <p className={`text-[12.5px] leading-relaxed mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{description}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            className={`h-[38px] rounded-full text-[12px] font-semibold border transition-colors cursor-pointer ${
              darkMode ? 'bg-[#181B26] border-[#222634] text-gray-300 hover:bg-[#222634]' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleConfirmClick}
            className={`h-[38px] rounded-full text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 ${confirmClasses}`}
          >
            {isProcessing && <Loader2 size={13} className="animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
