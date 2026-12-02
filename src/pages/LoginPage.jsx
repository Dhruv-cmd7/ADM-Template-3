import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, AlertCircle, ChevronLeft, Mail, Lock, KeyRound, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import KineticBackground from '../components/KineticBackground';
import { InteractiveHoverButton } from '../components/ui/interactive-hover-button';
import BrandLogo from '../components/dashboard/BrandLogo';
import { BRAND_CONFIG } from '../config/brand';

export default function LoginPage() {
  const { loginAdmin, addToast } = useApp();

  const [authView, setAuthView] = useState('login');
  const [email, setEmail] = useState(BRAND_CONFIG.demoAdmin.email);
  const [password, setPassword] = useState('DemoPass#2026');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.body.classList.add('dark');
  }, []);

  const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const formattedDate = `${DAYS[currentTime.getDay()]} ${currentTime.getDate()} ${MONTHS[currentTime.getMonth()]}`;
  let hours = currentTime.getHours();
  const minutes = String(currentTime.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const formattedTime = `${hours}:${minutes}${ampm}`;

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!email.trim() || !password) {
      setAuthError('Please enter both your email and password.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      addToast({ title: 'Welcome Back', message: `Signed in as ${BRAND_CONFIG.demoAdmin.name}`, type: 'success' });
      loginAdmin({ ...BRAND_CONFIG.demoAdmin, email: email.trim() });
    }, 500);
  };

  const handleRequestReset = (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetEmail.trim().includes('@')) {
      setResetError('Enter a valid email address.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setAuthView('forgot_success');
    }, 450);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#18191E] text-zinc-100 flex flex-col justify-between font-sans overflow-y-auto overflow-x-hidden select-none">
      <KineticBackground theme="dark" lineColor="#FFFFFF" bgColor="#18191E" />

      <header className="relative z-10 w-full h-16 border-b border-zinc-800/80 bg-[#0B0C0E] px-4 sm:px-8 flex items-center justify-between shadow-md animate-slide-from-top">
        <div className="flex items-center gap-3">
          <BrandLogo darkMode={true} />
          <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
            {BRAND_CONFIG.version}
          </span>
        </div>

        <div className="flex items-center gap-2.5 bg-zinc-900/80 border border-zinc-800/80 px-3 py-1.5 rounded-xl shadow-inner">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <div className="text-right font-mono leading-tight">
            <div className="text-[11px] font-semibold tracking-wider text-zinc-200">{formattedDate}</div>
            <div className="text-[10px] font-medium tracking-wider text-zinc-400">{formattedTime}</div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="relative w-full max-w-[375px] bg-[#101115]/95 border border-zinc-800/90 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.06)] rounded-2xl p-6 sm:p-7">
          {authView === 'login' && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h1 className="text-xl sm:text-[22px] font-bold text-white tracking-tight">Login to Admin Panel</h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[9.5px] font-mono uppercase">
                  <ShieldCheck className="w-3 h-3" />
                  <span>UI Kit</span>
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] font-mono tracking-wider text-zinc-400 uppercase mb-6">
                Enter any credentials to preview dashboard
              </p>

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-mono tracking-wider text-zinc-400 uppercase font-semibold">EMAIL</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-amber-400 transition-colors">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="w-full bg-[#16171B]/95 border border-zinc-800/90 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70 focus:ring-2 focus:ring-amber-500/15 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase font-semibold">PASSWORD</label>
                    <button
                      type="button"
                      onClick={() => setAuthView('forgot_email')}
                      className="text-[11px] text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-amber-400 transition-colors">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#16171B]/95 border border-zinc-800/90 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500/70 focus:ring-2 focus:ring-amber-500/15 transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <InteractiveHoverButton type="submit" isLoading={isLoading} text="Enter Dashboard" variant="light" />
                </div>
              </form>
            </div>
          )}

          {authView === 'forgot_email' && (
            <div>
              <button
                type="button"
                onClick={() => setAuthView('login')}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white mb-4 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-3">
                <KeyRound className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-white">Reset Password</h2>
              <p className="text-xs text-zinc-400 mt-1 mb-5">Enter your email address to preview the password reset state.</p>

              {resetError && (
                <div className="mb-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">{resetError}</div>
              )}

              <form onSubmit={handleRequestReset} className="space-y-4">
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-[#16171B] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-500/70"
                  required
                />
                <InteractiveHoverButton type="submit" isLoading={isLoading} loadingText="SENDING..." text="Send Reset Link" variant="light" />
              </form>
            </div>
          )}

          {authView === 'forgot_success' && (
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-white mb-1">Reset Link Sent</h2>
              <p className="text-xs text-zinc-400 mb-5">Demo recovery flow completed for {resetEmail}.</p>
              <button
                type="button"
                onClick={() => setAuthView('login')}
                className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Return to Login
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 w-full py-4 px-6 text-center text-[11px] font-mono text-zinc-500">
        {BRAND_CONFIG.appName} Admin UI Template &middot; Reusable Design System
      </footer>
    </div>
  );
}
