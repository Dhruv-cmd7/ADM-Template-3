import React, { useState, useEffect } from 'react';
import { X, Mail, Phone, Copy, Check, Globe, Calendar, Building2, Lock, Unlock } from 'lucide-react';
import { PlanBadge, StatusBadge, PromoCodeBadge } from '../../ui/Badge';
import UserAvatar from '../../ui/UserAvatar';
import { formatCurrency } from '../../../config/brand';

export default function UserDetailDrawer({ isOpen, onClose, user, darkMode, onToggleStatus, triggerToast }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const handleCopy = (text, fieldName) => {
    navigator?.clipboard?.writeText(text).catch(() => {});
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1800);
    triggerToast?.(`Copied ${fieldName}`, 'success');
  };

  const isSuspended = user.status === 'suspended';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-[460px] h-full shadow-2xl flex flex-col z-10 border-l ${
          darkMode ? 'bg-[#12141C] border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'
        }`}
      >
        <div className={`px-5 py-4 flex items-center justify-between border-b shrink-0 ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar name={user.name} className="w-10 h-10 rounded-full" textClassName="text-sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-[15px] font-bold truncate">{user.name}</h3>
                <StatusBadge status={user.status} />
              </div>
              <p className="text-[11px] text-gray-400 truncate">{user.company}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
              darkMode ? 'bg-[#181B26] text-gray-400 hover:text-white' : 'bg-gray-100 text-gray-600 hover:text-black'
            }`}
          >
            <X size={16} />
          </button>
        </div>

        <div className={`px-5 pt-3 flex items-center gap-2 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
          {['profile', 'billing'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-2.5 px-2 text-[12px] font-semibold capitalize border-b-2 transition-colors cursor-pointer ${
                activeTab === tab
                  ? darkMode
                    ? 'border-white text-white'
                    : 'border-black text-black'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {activeTab === 'profile' ? (
            <>
              <div className={`p-4 rounded-2xl border space-y-3 ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/70'}`}>
                {[
                  { icon: <Mail size={14} />, label: 'Email', value: user.email },
                  { icon: <Phone size={14} />, label: 'Phone', value: user.phone },
                  { icon: <Building2 size={14} />, label: 'Organization', value: user.company },
                  { icon: <Globe size={14} />, label: 'Region', value: user.country },
                  { icon: <Calendar size={14} />, label: 'Last Seen', value: user.lastActive },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-2 text-gray-400">
                      {row.icon}
                      <span>{row.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="truncate max-w-[200px]">{row.value}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(row.value, row.label)}
                        className="text-gray-400 hover:text-emerald-500 cursor-pointer"
                      >
                        {copiedField === row.label ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/70'}`}>
                  <span className="text-[10.5px] uppercase tracking-wider text-gray-400 font-semibold">Current Plan</span>
                  <div className="mt-1.5">
                    <PlanBadge plan={user.plan} />
                  </div>
                </div>
                <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/70'}`}>
                  <span className="text-[10.5px] uppercase tracking-wider text-gray-400 font-semibold">Active Projects</span>
                  <p className="text-[20px] font-bold mt-1">{user.projectsCount}</p>
                </div>
              </div>
            </>
          ) : (
            <div className={`p-4 rounded-2xl border space-y-3 ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/70'}`}>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-gray-400">Lifetime Spend</span>
                <span className="text-[18px] font-bold">{formatCurrency(user.spend)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-gray-400">Subscription Tier</span>
                <PlanBadge plan={user.plan} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-gray-400">Applied Promo</span>
                <PromoCodeBadge code={user.promoCode} />
              </div>
            </div>
          )}
        </div>

        <div className={`px-5 py-4 border-t flex items-center gap-2.5 ${darkMode ? 'border-gray-800 bg-[#10121A]' : 'border-gray-100 bg-gray-50'}`}>
          <button
            type="button"
            onClick={() => onToggleStatus?.(user)}
            className={`flex-1 h-[38px] rounded-full text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              isSuspended
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            {isSuspended ? <Unlock size={14} /> : <Lock size={14} />}
            <span>{isSuspended ? 'Restore Account' : 'Suspend Account'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`px-5 h-[38px] rounded-full text-[12px] font-semibold border cursor-pointer ${
              darkMode ? 'bg-[#181B26] border-gray-800 text-gray-300' : 'bg-white border-gray-200 text-gray-700'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
