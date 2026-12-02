import React from 'react';
import {
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Bell,
  BellOff,
  Search,
  X,
  LogOut,
  Settings,
  Check,
  CheckCheck,
  ArrowRight,
  Clock,
  Headphones,
  CreditCard,
  Shield,
  Server,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import ConfirmationModal from '../modals/ConfirmationModal';
import GlobalSearchPalette from './GlobalSearchPalette';
import { RoleBadge } from '../../ui/Badge';

const getAlertMeta = (notif) => {
  const type = (notif?.type || '').toLowerCase();
  if (type === 'inquiry') {
    return {
      icon: <Headphones size={13.5} strokeWidth={2.4} />,
      avatarBg: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
    };
  }
  if (type === 'subscription') {
    return {
      icon: <CreditCard size={13.5} strokeWidth={2.4} />,
      avatarBg: 'bg-[#86EFAC]/40 text-[#166534] border-[#86EFAC] dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    };
  }
  if (type === 'security') {
    return {
      icon: <Shield size={13.5} strokeWidth={2.4} />,
      avatarBg: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-900/60 dark:text-slate-300 dark:border-slate-700/60',
    };
  }
  return {
    icon: <Server size={13.5} strokeWidth={2.4} />,
    avatarBg: 'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
  };
};

export default function Header({
  darkMode,
  toggleTheme,
  isFullscreen,
  toggleFullscreen,
  notifications,
  setNotifications,
  notificationDropdownOpen,
  setNotificationDropdownOpen,
  profileDropdownOpen,
  setProfileDropdownOpen,
  searchOpen,
  setSearchOpen,
  searchQuery,
  setSearchQuery,
  setActiveSide,
  triggerToast,
  users = [],
  catalogItems = [],
}) {
  const { currentAdminUser, logoutAdmin } = useApp();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = React.useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      const isModK = (e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k';
      const target = e.target;
      const isEditingField =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      const isSlash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditingField;

      if (isModK || isSlash) {
        e.preventDefault();
        setNotificationDropdownOpen(false);
        setProfileDropdownOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setNotificationDropdownOpen, setProfileDropdownOpen, setSearchOpen]);

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n) => n?.unread).length : 0;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    triggerToast('All alerts marked as read', 'success');
  };

  const handleMarkOneRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    triggerToast('Alert marked as read', 'info');
  };

  return (
    <>
      {(notificationDropdownOpen || profileDropdownOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setNotificationDropdownOpen(false);
            setProfileDropdownOpen(false);
          }}
        />
      )}

      <div className="flex items-center gap-1.5 sm:gap-2.5 relative z-50">
        {searchQuery ? (
          <div
            className={`flex items-center gap-1.5 h-[38px] sm:h-[41px] rounded-full border pl-3 sm:pl-3.5 pr-2 shadow-sm transition-all ${
              darkMode ? 'bg-[#10121A] border-[#2C3346] text-gray-100' : 'bg-white border-gray-300 text-gray-900'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setNotificationDropdownOpen(false);
                setProfileDropdownOpen(false);
                setSearchOpen(true);
              }}
              className="flex items-center gap-2 text-[12px] font-medium max-w-[110px] sm:max-w-[180px] cursor-pointer"
            >
              <Search size={14} className="text-amber-500 shrink-0" />
              <span className="truncate">{searchQuery}</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                darkMode ? 'text-gray-400 hover:bg-[#1E2332] hover:text-white' : 'text-gray-400 hover:bg-gray-100 hover:text-black'
              }`}
            >
              <X size={13} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setNotificationDropdownOpen(false);
              setProfileDropdownOpen(false);
              setSearchOpen(true);
            }}
            aria-label="Global Search"
            title="Search Admin Panel (Ctrl+K or /)"
            className={`h-[38px] w-[38px] sm:h-[41px] sm:w-auto sm:px-3.5 rounded-full border flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer shrink-0 shadow-sm ${
              darkMode
                ? 'bg-[#10121A] border-[#222634] text-gray-200 hover:bg-[#181B26] hover:border-[#32384a]'
                : 'bg-white border-gray-200/80 text-[#1a1a1a] hover:bg-gray-100 hover:border-gray-300'
            }`}
          >
            <Search size={15} strokeWidth={1.9} />
            <span className="hidden md:inline text-[12px] font-medium opacity-75">Search</span>
          </button>
        )}

        <GlobalSearchPalette
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          darkMode={darkMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          setActiveSide={setActiveSide}
          users={users}
          catalogItems={catalogItems}
          triggerToast={triggerToast}
        />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className={`w-[38px] h-[38px] sm:w-[41px] sm:h-[41px] rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 hover:scale-105 active:scale-95 shadow-sm group ${
            darkMode
              ? 'bg-[#10121A] border-[#222634] text-white hover:bg-[#181B26] hover:border-white/30'
              : 'bg-white border-gray-200/80 text-black hover:bg-gray-100 hover:border-black/30'
          }`}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <div className="transition-transform duration-300 ease-out group-hover:rotate-12 flex items-center justify-center">
            {darkMode ? <Sun size={17} strokeWidth={1.8} /> : <Moon size={17} strokeWidth={1.8} />}
          </div>
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="Toggle Fullscreen"
          className={`hidden sm:flex w-[41px] h-[41px] rounded-full border items-center justify-center transition-all duration-200 cursor-pointer shrink-0 hover:scale-105 active:scale-95 shadow-sm ${
            darkMode
              ? 'bg-[#10121A] border-[#222634] text-gray-200 hover:bg-[#181B26] hover:border-[#32384a]'
              : 'bg-white border-gray-200/80 text-[#1a1a1a] hover:bg-gray-100 hover:border-gray-300'
          }`}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={17} strokeWidth={1.8} /> : <Maximize2 size={17} strokeWidth={1.8} />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationDropdownOpen(!notificationDropdownOpen);
              setProfileDropdownOpen(false);
            }}
            aria-label="Notifications"
            className={`relative w-[38px] h-[38px] sm:w-[41px] sm:h-[41px] rounded-full border flex items-center justify-center transition-all duration-150 cursor-pointer shrink-0 shadow-sm ${
              notificationDropdownOpen
                ? darkMode
                  ? 'bg-white border-white text-black shadow-[0_0_14px_rgba(255,255,255,0.3)]'
                  : 'bg-[#181818] border-[#181818] text-white'
                : darkMode
                ? 'bg-[#10121A] border-[#222634] text-gray-200 hover:bg-[#181B26]'
                : 'bg-white border-gray-200/80 text-[#1a1a1a] hover:bg-gray-100'
            }`}
          >
            <Bell size={17} strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none border-2 border-white dark:border-[#10121A]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <div
            className={`absolute -right-[44px] sm:right-0 mt-2.5 w-[calc(100vw-24px)] sm:w-[410px] max-w-[calc(100vw-24px)] rounded-2xl shadow-2xl border z-50 overflow-hidden transition-all duration-200 ease-out origin-top-right ${
              notificationDropdownOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
            } ${darkMode ? 'bg-[#10121A]/95 border-[#222634] text-white backdrop-blur-xl' : 'bg-white/95 border-gray-200/90 text-gray-900 backdrop-blur-xl'}`}
          >
            <div className={`px-3.5 py-3 border-b flex items-center justify-between gap-2 select-none ${darkMode ? 'border-gray-800/80 bg-[#141724]/70' : 'border-gray-100 bg-gray-50/80'}`}>
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${darkMode ? 'bg-white/10 text-white' : 'bg-black/5 text-gray-900'}`}>
                  <Bell size={13} strokeWidth={2.4} />
                </div>
                <div className="flex items-center gap-2 truncate">
                  <span className="text-[13px] font-bold tracking-tight">Workspace Alerts</span>
                  {unreadCount > 0 ? (
                    <span className="h-[20px] px-2 rounded-full bg-[#FDA4AF] text-[#9F1239] dark:bg-rose-950/60 dark:text-rose-300 text-[10px] font-semibold inline-flex items-center gap-1 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9F1239] dark:bg-rose-400" />
                      <span>{unreadCount} New</span>
                    </span>
                  ) : (
                    <span className="h-[20px] px-2 rounded-full bg-[#34D399] text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-semibold inline-flex items-center gap-1 shrink-0">
                      <Check size={9} strokeWidth={2.8} />
                      <span>All Read</span>
                    </span>
                  )}
                </div>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="h-[20px] px-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <CheckCheck size={10} strokeWidth={2.6} />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            <div className="p-2 space-y-1.5 max-h-[340px] overflow-y-auto custom-scrollbar">
              {notifications.length > 0 ? (
                notifications.map((notif) => {
                  const meta = getAlertMeta(notif);
                  return (
                    <div
                      key={notif.id}
                      onClick={() => {
                        if (notif.unread) handleMarkOneRead(notif.id);
                        setNotificationDropdownOpen(false);
                        if (typeof notif.linkTab === 'number') setActiveSide(notif.linkTab);
                      }}
                      className={`group relative px-2.5 py-2 rounded-xl cursor-pointer transition-all border flex items-center gap-2.5 select-none ${
                        notif.unread
                          ? darkMode
                            ? 'bg-[#151824] hover:bg-[#1B2030] border-white/20'
                            : 'bg-neutral-50 hover:bg-neutral-100 border-black/15'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105 ${meta.avatarBg}`}>
                        {meta.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <p className="text-[12px] font-bold truncate">{notif.title}</p>
                          <span className="text-[9.5px] text-gray-400 flex items-center gap-1 shrink-0">
                            <Clock size={9} />
                            {notif.time}
                          </span>
                        </div>
                        <p className={`text-[11px] truncate mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{notif.desc}</p>
                      </div>
                      <div className="shrink-0 flex items-center justify-center pl-0.5">
                        {notif.unread ? (
                          <div className="relative flex items-center justify-center">
                            <span className="group-hover:hidden w-1.5 h-1.5 rounded-full bg-red-500" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkOneRead(notif.id);
                              }}
                              className="hidden group-hover:flex w-5 h-5 rounded-full items-center justify-center text-gray-400 hover:text-[#064E3B] hover:bg-[#34D399] transition-all cursor-pointer"
                              title="Mark as read"
                            >
                              <Check size={11} strokeWidth={3} />
                            </button>
                          </div>
                        ) : (
                          <span className="w-1.5 h-1.5" />
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-7 px-4 text-center flex flex-col items-center justify-center">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-2.5 ${darkMode ? 'bg-[#181B26] text-gray-500' : 'bg-gray-100 text-gray-400'}`}>
                    <BellOff size={20} strokeWidth={1.8} />
                  </div>
                  <p className="text-[12.5px] font-bold">No Alerts Right Now</p>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-[230px]">All incoming tickets, billing updates, and security alerts appear here.</p>
                </div>
              )}
            </div>

            <div className={`px-3.5 py-2.5 border-t flex items-center justify-between select-none ${darkMode ? 'border-gray-800/80 bg-[#141724]/50' : 'border-gray-100 bg-gray-50/60'}`}>
              <span className="text-[10px] text-gray-400 font-medium">{notifications.length} alerts logged</span>
              <button
                type="button"
                onClick={() => {
                  setNotificationDropdownOpen(false);
                  setActiveSide(6);
                }}
                className="group inline-flex items-center gap-1 text-[11px] font-semibold text-gray-900 dark:text-white hover:underline cursor-pointer"
              >
                <span>View all in Notifications Hub</span>
                <ArrowRight size={12} strokeWidth={2.4} className="group-hover:translate-x-1 transition-transform duration-150" />
              </button>
            </div>
          </div>
        </div>

        {/* Profile Icon Button & Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileDropdownOpen(!profileDropdownOpen);
              setNotificationDropdownOpen(false);
            }}
            className={`w-[38px] h-[38px] sm:w-[41px] sm:h-[41px] rounded-full border flex items-center justify-center cursor-pointer transition-colors shadow-sm ${
              profileDropdownOpen
                ? darkMode
                  ? 'bg-white border-white text-black shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                  : 'bg-[#181818] border-[#181818] text-white'
                : darkMode
                ? 'bg-[#10121A] border-[#222634] text-gray-200 hover:bg-[#181B26]'
                : 'bg-white border-gray-200/80 text-[#181818] hover:bg-gray-100'
            }`}
            title="Admin Profile"
          >
            <svg width="16.5" height="16.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>

          <div
            className={`absolute right-0 mt-2.5 w-64 rounded-2xl shadow-2xl border p-2 z-50 transition-all duration-200 origin-top-right ${
              profileDropdownOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
            } ${darkMode ? 'bg-[#10121A]/95 border-[#222634] text-white backdrop-blur-xl' : 'bg-white/95 border-gray-200 text-gray-900 backdrop-blur-xl'}`}
          >
            <div className="px-3 py-2 border-b border-gray-500/10 mb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold truncate">{currentAdminUser?.name || 'Admin'}</span>
                <span className="h-[20px] px-2 rounded-full bg-[#34D399] text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-semibold inline-flex items-center gap-1 shrink-0">
                  <Check size={9} strokeWidth={2.8} />
                  <span>Active</span>
                </span>
              </div>
              <div className="text-[10.5px] text-gray-400 truncate mt-0.5">{currentAdminUser?.email}</div>
              <div className="mt-2">
                <RoleBadge role={currentAdminUser?.role || 'admin'} />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setProfileDropdownOpen(false);
                setActiveSide(9);
              }}
              className={`w-full h-[34px] rounded-xl font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-[11.5px] mb-1.5 ${
                darkMode ? 'bg-[#181B26] hover:bg-[#202534] text-gray-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
              }`}
            >
              <Settings size={13} />
              <span>Account Settings</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileDropdownOpen(false);
                setIsLogoutModalOpen(true);
              }}
              className="w-full h-[34px] rounded-xl bg-red-500/10 text-red-500 font-semibold hover:bg-red-500 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-[11.5px]"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => {
          setIsLogoutModalOpen(false);
          logoutAdmin();
        }}
        title="Sign Out Of Workspace?"
        description="You will be returned to the template Login Page. You can sign right back in with one click."
        confirmText="Yes, Sign Out"
        cancelText="Stay Here"
        variant="logout"
        darkMode={darkMode}
      />
    </>
  );
}
