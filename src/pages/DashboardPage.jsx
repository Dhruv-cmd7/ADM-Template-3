import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { flushSync } from 'react-dom';
import { Menu } from 'lucide-react';
import Sidebar, { sidebarMenuItems } from '../components/dashboard/layout/Sidebar';
import Header from '../components/dashboard/layout/Header';
import BrandLogo from '../components/dashboard/BrandLogo';
import ConfirmationModal from '../components/dashboard/modals/ConfirmationModal';
import { PageLoader } from '../components/ui/RippleWaveLoader';
import { useApp } from '../context/AppContext';
import { UnsavedChangesProvider, useUnsavedChangesContext } from '../context/UnsavedChangesContext';
import { BRAND_CONFIG } from '../config/brand';
import {
  INITIAL_USERS,
  INITIAL_CATALOG_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ENQUIRIES,
} from '../data/mockData';

const OverviewTab = lazy(() => import('../components/dashboard/tabs/OverviewTab'));
const AnalyticsTab = lazy(() => import('../components/dashboard/tabs/AnalyticsTab'));
const ProjectsCatalogTab = lazy(() => import('../components/dashboard/tabs/ProjectsCatalogTab'));
const UsersTab = lazy(() => import('../components/dashboard/tabs/UsersTab'));
const BillingRevenueTab = lazy(() => import('../components/dashboard/tabs/BillingRevenueTab'));
const TeamRolesTab = lazy(() => import('../components/dashboard/tabs/TeamRolesTab'));
const NotificationsTab = lazy(() => import('../components/dashboard/tabs/NotificationsTab'));
const SupportTicketsTab = lazy(() => import('../components/dashboard/tabs/SupportTicketsTab'));
const ServiceHealthTab = lazy(() => import('../components/dashboard/tabs/ServiceHealthTab'));
const SettingsTab = lazy(() => import('../components/dashboard/tabs/SettingsTab'));
const UIKitTab = lazy(() => import('../components/dashboard/tabs/UIKitTab'));

function DashboardPageInner() {
  const { currentAdminUser, addToast } = useApp();
  const unsavedCtx = useUnsavedChangesContext();

  const [activeSide, setActiveSideState] = useState(0);
  const [pendingTabNavigation, setPendingTabNavigation] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [timeframe, setTimeframe] = useState('All Time');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [users, setUsers] = useState(INITIAL_USERS);
  const [catalogItems, setCatalogItems] = useState(INITIAL_CATALOG_ITEMS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [tickets, setTickets] = useState(INITIAL_ENQUIRIES);

  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(`${BRAND_CONFIG.storagePrefix}theme`);
      if (saved !== null) return saved === 'dark';
      return document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(`${BRAND_CONFIG.storagePrefix}theme`, darkMode ? 'dark' : 'light');
    } catch {}
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const isThemeTransitioningRef = useRef(false);

  const toggleTheme = (event) => {
    if (isThemeTransitioningRef.current) return;
    const nextMode = !darkMode;

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDarkMode(nextMode);
      triggerToast(nextMode ? 'Switched to Dark Mode' : 'Switched to Light Mode', 'info');
      return;
    }

    isThemeTransitioningRef.current = true;
    document.documentElement.classList.add('theme-transitioning');

    const target = event?.currentTarget;
    const rect = target?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setDarkMode(nextMode);
        if (nextMode) {
          document.documentElement.classList.add('dark');
          document.body.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
          document.body.classList.remove('dark');
        }
      });
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });

    transition.finished.finally(() => {
      isThemeTransitioningRef.current = false;
      document.documentElement.classList.remove('theme-transitioning');
    });

    triggerToast(nextMode ? 'Switched to Dark Mode' : 'Switched to Light Mode', 'info');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const triggerToast = (message, type = 'info') => {
    addToast({ title: message, type });
  };

  const setActiveSide = (index) => {
    if (index === activeSide) return;
    if (unsavedCtx?.hasDirtyChanges) {
      setPendingTabNavigation(index);
      return;
    }
    setActiveSideState(index);
  };

  const getPageTitle = () => {
    if (activeSide === 0) {
      const firstName = (currentAdminUser?.name || 'Admin').split(' ')[0];
      return `Welcome back, ${firstName}`;
    }
    return sidebarMenuItems.find((m) => m.tabIndex === activeSide)?.label || 'Dashboard';
  };

  const openTicketsCount = tickets.filter((t) => t.status === 'open').length;

  return (
    <div
      className={`flex h-screen w-full overflow-hidden transition-colors duration-200 ${
        darkMode ? 'bg-[#0C0D12] text-white' : 'bg-[#f8f9fa] text-[#111111]'
      }`}
    >
      <div className="hidden lg:block h-full py-2.5 pl-0 shrink-0 z-20">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeSide={activeSide}
          setActiveSide={setActiveSide}
          darkMode={darkMode}
          openTicketsCount={openTicketsCount}
        />
      </div>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative z-10 w-[265px] max-w-[82vw] h-full">
            <Sidebar
              sidebarOpen={true}
              activeSide={activeSide}
              setActiveSide={setActiveSide}
              darkMode={darkMode}
              isMobileDrawer={true}
              onCloseMobileDrawer={() => setMobileSidebarOpen(false)}
              openTicketsCount={openTicketsCount}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto custom-scrollbar px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="flex items-start justify-between gap-3 mb-3 sm:mb-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className={`lg:hidden w-[38px] h-[38px] sm:w-[41px] sm:h-[41px] rounded-full border flex items-center justify-center cursor-pointer shrink-0 shadow-sm ${
                darkMode ? 'bg-[#10121A] border-[#222634] text-white' : 'bg-white border-gray-200/80 text-gray-900'
              }`}
              aria-label="Open Navigation Menu"
            >
              <Menu size={18} strokeWidth={2.2} />
            </button>

            <div className="lg:hidden">
              <BrandLogo darkMode={darkMode} compact={true} onClick={() => setActiveSide(0)} />
            </div>

            {!sidebarOpen && (
              <div className="hidden lg:block mr-1">
                <BrandLogo darkMode={darkMode} compact={true} onClick={() => setActiveSide(0)} />
              </div>
            )}

            <h1 className={`hidden sm:block text-[21px] sm:text-[25px] xl:text-[28px] font-semibold tracking-[-0.025em] leading-tight truncate ${darkMode ? 'text-white' : 'text-[#0d0d0d]'}`}>
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex flex-col items-end shrink-0 gap-1.5 pb-1">
            <Header
              darkMode={darkMode}
              toggleTheme={toggleTheme}
              isFullscreen={isFullscreen}
              toggleFullscreen={toggleFullscreen}
              notifications={notifications}
              setNotifications={setNotifications}
              notificationDropdownOpen={notificationDropdownOpen}
              setNotificationDropdownOpen={setNotificationDropdownOpen}
              profileDropdownOpen={profileDropdownOpen}
              setProfileDropdownOpen={setProfileDropdownOpen}
              searchOpen={searchOpen}
              setSearchOpen={setSearchOpen}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              setActiveSide={setActiveSide}
              triggerToast={triggerToast}
              users={users}
              catalogItems={catalogItems}
            />
            <p className={`text-[11px] font-medium text-right hidden sm:block ${darkMode ? 'text-gray-400' : 'text-[#686d6a]'}`}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="sm:hidden flex items-center justify-between gap-2 mb-3 -mt-1 min-w-0">
          <h1 className={`text-[19px] font-bold tracking-tight truncate ${darkMode ? 'text-white' : 'text-[#0d0d0d]'}`}>{getPageTitle()}</h1>
        </div>

        <main className="flex-1 min-w-0 pb-8 flex flex-col">
          <Suspense fallback={<PageLoader darkMode={darkMode} label="Loading view..." />}>
            {activeSide === 0 && (
              <OverviewTab
                darkMode={darkMode}
                timeframe={timeframe}
                setTimeframe={setTimeframe}
                triggerToast={triggerToast}
                setActiveSide={setActiveSide}
              />
            )}
            {activeSide === 1 && <AnalyticsTab darkMode={darkMode} triggerToast={triggerToast} />}
            {activeSide === 2 && (
              <ProjectsCatalogTab
                darkMode={darkMode}
                catalogItems={catalogItems}
                setCatalogItems={setCatalogItems}
                searchQuery={searchQuery}
                triggerToast={triggerToast}
              />
            )}
            {activeSide === 3 && (
              <UsersTab darkMode={darkMode} users={users} setUsers={setUsers} searchQuery={searchQuery} triggerToast={triggerToast} />
            )}
            {activeSide === 4 && <BillingRevenueTab darkMode={darkMode} triggerToast={triggerToast} />}
            {activeSide === 5 && <TeamRolesTab darkMode={darkMode} triggerToast={triggerToast} />}
            {activeSide === 6 && (
              <NotificationsTab
                darkMode={darkMode}
                notifications={notifications}
                setNotifications={setNotifications}
                triggerToast={triggerToast}
              />
            )}
            {activeSide === 7 && (
              <SupportTicketsTab darkMode={darkMode} tickets={tickets} setTickets={setTickets} triggerToast={triggerToast} />
            )}
            {activeSide === 8 && <ServiceHealthTab darkMode={darkMode} triggerToast={triggerToast} />}
            {activeSide === 9 && <SettingsTab darkMode={darkMode} toggleTheme={toggleTheme} triggerToast={triggerToast} />}
            {activeSide === 10 && <UIKitTab darkMode={darkMode} triggerToast={triggerToast} />}
          </Suspense>
        </main>
      </div>

      <ConfirmationModal
        isOpen={pendingTabNavigation !== null}
        onClose={() => setPendingTabNavigation(null)}
        onConfirm={() => {
          const target = pendingTabNavigation;
          setPendingTabNavigation(null);
          unsavedCtx?.clearAllDirty?.();
          if (target !== null) setActiveSideState(target);
        }}
        title="Discard unsaved changes?"
        description={`You have unsaved edits${unsavedCtx?.firstDirtyLabel ? ` in ${unsavedCtx.firstDirtyLabel}` : ''}.`}
        confirmText="Discard & Switch"
        cancelText="Stay Here"
        variant="warning"
        darkMode={darkMode}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <UnsavedChangesProvider>
      <DashboardPageInner />
    </UnsavedChangesProvider>
  );
}
