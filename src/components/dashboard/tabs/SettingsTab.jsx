import React, { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, Check, Sun, Moon, KeyRound, Copy, RefreshCw } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { RoleBadge, AutoGenerateBadgeButton, Badge } from '../../ui/Badge';
import { ToggleSwitch, SegmentedControl } from '../../ui/FormControls';
import { useUnsavedChangesGuard } from '../../../context/UnsavedChangesContext';

export default function SettingsTab({ darkMode, toggleTheme, triggerToast }) {
  const { currentAdminUser, updateAdminUser } = useApp();
  const [section, setSection] = useState('general');

  const [name, setName] = useState(currentAdminUser?.name || '');
  const [email, setEmail] = useState(currentAdminUser?.email || '');
  const [savedName, setSavedName] = useState(currentAdminUser?.name || '');
  const [savedEmail, setSavedEmail] = useState(currentAdminUser?.email || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [generated, setGenerated] = useState(false);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [auditDigest, setAuditDigest] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);
  const [apiKey, setApiKey] = useState('nx_live_84f2a9c1e7b043d6910a8c3e5f');

  const isProfileDirty = name !== savedName || email !== savedEmail;
  useUnsavedChangesGuard('template-settings', isProfileDirty, 'Account Settings');

  const getScore = (pwd) => {
    if (!pwd) return 0;
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };

  const score = getScore(newPassword);
  const strengthMeta =
    score <= 1 ? { label: 'Weak', color: 'bg-rose-500' } : score === 2 ? { label: 'Fair', color: 'bg-amber-500' } : score === 3 ? { label: 'Good', color: 'bg-blue-500' } : { label: 'Strong', color: 'bg-emerald-500' };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateAdminUser({ name: name.trim(), email: email.trim() });
    setSavedName(name.trim());
    setSavedEmail(email.trim());
    triggerToast('Profile preferences updated', 'success');
  };

  const handleGenerate = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
    let pwd = '';
    for (let i = 0; i < 14; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    setNewPassword(pwd);
    setConfirmPassword(pwd);
    setShowNew(true);
    setGenerated(true);
    setTimeout(() => setGenerated(false), 1800);
    navigator?.clipboard?.writeText(pwd).catch(() => {});
    triggerToast('Generated strong password & copied', 'success');
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword !== confirmPassword) {
      triggerToast('Ensure passwords match and have at least 8 characters', 'warning');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    triggerToast('Password updated (UI preview)', 'success');
  };

  const rotateApiKey = () => {
    const randomHex = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setApiKey(`nx_live_${randomHex}`);
    triggerToast('Rotated workspace API key', 'success');
  };

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={section}
          onChange={setSection}
          darkMode={darkMode}
          options={[
            { id: 'general', label: 'Profile & Theme' },
            { id: 'security', label: 'Security & Keys' },
          ]}
        />
      </div>

      {section === 'general' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form
            onSubmit={handleSaveProfile}
            className={`rounded-[22px] p-5 sm:p-6 border space-y-4 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold">Profile Information</h3>
                <p className="text-[11.5px] text-gray-400">Triggers unsaved changes guard when modified</p>
              </div>
              <RoleBadge role={currentAdminUser?.role || 'admin'} />
            </div>

            <div className="space-y-3 text-[12px]">
              <div>
                <label className="block font-semibold text-gray-400 mb-1">Display Name</label>
                <div className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                  <User size={14} className="text-gray-400" />
                  <input value={name} onChange={(e) => setName(e.target.value)} className="flex-1 bg-transparent outline-none" />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-400 mb-1">Email Address</label>
                <div className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                  <Mail size={14} className="text-gray-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 bg-transparent outline-none" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isProfileDirty}
              className={`h-[38px] px-5 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${
                darkMode ? 'bg-white text-black' : 'bg-black text-white'
              }`}
            >
              <Check size={14} />
              <span>Save Profile</span>
            </button>
          </form>

          <div className={`rounded-[22px] p-5 sm:p-6 border space-y-5 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold">Preferences & Appearance</h3>
                <p className="text-[11.5px] text-gray-400">Theme mode and notification toggles</p>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className={`h-[34px] px-3.5 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1.5 border cursor-pointer ${
                  darkMode ? 'bg-[#181B26] border-gray-700 text-white' : 'bg-gray-100 border-gray-200 text-black'
                }`}
              >
                {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                <span>{darkMode ? 'Light' : 'Dark'}</span>
              </button>
            </div>

            <div className="space-y-4 pt-2 border-t border-gray-100 dark:border-gray-800">
              <ToggleSwitch
                checked={emailAlerts}
                onChange={(v) => {
                  setEmailAlerts(v);
                  triggerToast(`Email alerts ${v ? 'enabled' : 'paused'}`, 'info');
                }}
                label="Email Security Alerts"
                description="Notify administrators on new device sign-ins"
                darkMode={darkMode}
              />
              <ToggleSwitch
                checked={auditDigest}
                onChange={(v) => {
                  setAuditDigest(v);
                  triggerToast(`Weekly audit digest ${v ? 'enabled' : 'disabled'}`, 'info');
                }}
                label="Weekly Audit Digest"
                description="Send automated summary every Monday morning"
                darkMode={darkMode}
              />
              <ToggleSwitch
                checked={twoFactor}
                onChange={(v) => {
                  setTwoFactor(v);
                  triggerToast(`2FA enforcement ${v ? 'enabled' : 'disabled'}`, 'info');
                }}
                label="Enforce Team 2FA"
                description="Require TOTP verification for all staff accounts"
                darkMode={darkMode}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form
            onSubmit={handleSavePassword}
            className={`rounded-[22px] p-5 sm:p-6 border space-y-4 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold">Password & Security</h3>
                <p className="text-[11.5px] text-gray-400">Live strength indicator + generator</p>
              </div>
              <AutoGenerateBadgeButton onClick={handleGenerate} isGenerated={generated} />
            </div>

            <div className="space-y-3 text-[12px]">
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <div className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                <Lock size={14} className="text-gray-400" />
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="flex-1 bg-transparent outline-none"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="text-gray-400 cursor-pointer">
                  {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>

              {newPassword && (
                <div className="space-y-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div key={lvl} className={`h-1.5 rounded-full ${score >= lvl ? strengthMeta.color : 'bg-gray-200 dark:bg-gray-800'}`} />
                    ))}
                  </div>
                  <span className="text-[10.5px] font-semibold text-gray-400">Strength: {strengthMeta.label}</span>
                </div>
              )}

              <input
                type={showNew ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
            </div>

            <button
              type="submit"
              className={`h-[38px] px-5 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                darkMode ? 'bg-white text-black' : 'bg-black text-white'
              }`}
            >
              <span>Update Password</span>
            </button>
          </form>

          <div className={`rounded-[22px] p-5 sm:p-6 border space-y-4 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold">API Keys & Webhooks</h3>
                <p className="text-[11.5px] text-gray-400">Production secret token management UI</p>
              </div>
              <Badge color="emerald" variant="soft" dot>Active Key</Badge>
            </div>

            <div className={`p-3.5 rounded-2xl border space-y-2 ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <span className="flex items-center gap-1.5 font-semibold"><KeyRound size={12} /> Primary Secret Key</span>
                <span>Created Oct 2026</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-[12px] font-mono truncate">{apiKey}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator?.clipboard?.writeText(apiKey).catch(() => {});
                    triggerToast('API key copied to clipboard', 'success');
                  }}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:text-emerald-500 cursor-pointer shrink-0"
                  title="Copy Key"
                >
                  <Copy size={13} />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={rotateApiKey}
              className={`h-[36px] px-4 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                darkMode ? 'bg-[#181B26] border-gray-800 hover:border-gray-600' : 'bg-gray-100 border-gray-200 hover:bg-gray-200'
              }`}
            >
              <RefreshCw size={12} />
              <span>Rotate Secret Key</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
