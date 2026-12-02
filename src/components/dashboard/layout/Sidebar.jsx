import React from 'react';
import {
  LayoutGrid,
  BarChart3,
  FolderKanban,
  Users,
  CreditCard,
  ShieldCheck,
  Bell,
  Inbox,
  Activity,
  Settings,
  Layers,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import BrandLogo from '../BrandLogo';

export const sidebarMenuItems = [
  { icon: <LayoutGrid size={18} strokeWidth={1.8} />, label: 'Overview', tabIndex: 0 },
  { icon: <BarChart3 size={18} strokeWidth={1.8} />, label: 'Analytics', tabIndex: 1 },
  { icon: <FolderKanban size={18} strokeWidth={1.8} />, label: 'Projects & Catalog', tabIndex: 2 },
  { icon: <Users size={18} strokeWidth={1.8} />, label: 'Users Directory', tabIndex: 3 },
  { icon: <CreditCard size={18} strokeWidth={1.8} />, label: 'Billing & Revenue', tabIndex: 4 },
  { icon: <ShieldCheck size={18} strokeWidth={1.8} />, label: 'Team & Roles', tabIndex: 5 },
  { icon: <Bell size={18} strokeWidth={1.8} />, label: 'Notifications', tabIndex: 6 },
  { icon: <Inbox size={18} strokeWidth={1.8} />, label: 'Support Tickets', tabIndex: 7 },
  { icon: <Activity size={18} strokeWidth={1.8} />, label: 'Service Health', tabIndex: 8 },
  { icon: <Settings size={18} strokeWidth={1.6} />, label: 'Settings', tabIndex: 9 },
  { icon: <Layers size={18} strokeWidth={1.8} />, label: 'UI Kit Showcase', tabIndex: 10 },
];

export default function Sidebar({
  sidebarOpen,
  setSidebarOpen,
  activeSide,
  setActiveSide,
  darkMode,
  isMobileDrawer = false,
  onCloseMobileDrawer,
  openTicketsCount = 0,
}) {
  if (isMobileDrawer) {
    return (
      <aside
        className={`flex flex-col justify-between py-4 px-3.5 shadow-2xl h-full select-none w-full border-r ${
          darkMode ? 'bg-[#10121A] border-[#222634] text-gray-200' : 'bg-white border-gray-200 text-gray-800'
        }`}
      >
        <div className="flex flex-col w-full h-full min-h-0 items-stretch">
          <div className="flex items-center justify-between w-full mb-3 shrink-0 px-1 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
            <BrandLogo
              darkMode={darkMode}
              onClick={() => {
                setActiveSide(0);
                onCloseMobileDrawer?.();
              }}
            />
            <button
              type="button"
              onClick={onCloseMobileDrawer}
              className={`w-[34px] h-[34px] rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                darkMode ? 'bg-[#181B26] hover:bg-[#222634] text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
              title="Close Navigation Drawer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 w-full min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-1.5 py-1">
            {sidebarMenuItems.map((item) => {
              const isActive = activeSide === item.tabIndex;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setActiveSide(item.tabIndex);
                    onCloseMobileDrawer?.();
                  }}
                  className={`w-full h-[42px] rounded-full px-3.5 gap-3 transition-all duration-150 cursor-pointer flex items-center shrink-0 active:scale-[0.98] ${
                    isActive
                      ? darkMode
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'bg-[#121316] text-white font-bold'
                      : darkMode
                      ? 'bg-[#161822] text-gray-300 hover:bg-[#1E2230] hover:text-white'
                      : 'bg-[#f5f5f5] text-[#333333] hover:bg-[#eaeaea]'
                  }`}
                >
                  <span className="w-5 h-5 flex items-center justify-center shrink-0">{item.icon}</span>
                  <span className={`text-[12.5px] whitespace-nowrap overflow-hidden text-ellipsis flex-1 text-left ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                  {item.tabIndex === 7 && openTicketsCount > 0 && (
                    <span
                      className={`min-w-[20px] h-[18px] px-1.5 rounded-full text-[10px] font-bold inline-flex items-center justify-center leading-none shrink-0 ${
                        isActive ? (darkMode ? 'bg-black text-white' : 'bg-white text-black') : 'bg-rose-600 text-white'
                      }`}
                    >
                      {openTicketsCount > 99 ? '99+' : openTicketsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={`transition-all duration-300 ease-in-out flex flex-col justify-between rounded-r-[24px] rounded-l-none py-3.5 shadow-[2px_0_12px_rgba(0,0,0,0.02)] border-y border-r border-l-0 h-full select-none ${
        darkMode ? 'bg-[#10121A] border-[#222634] text-gray-200' : 'bg-white border-gray-100 text-gray-800'
      } ${sidebarOpen ? 'w-[212px] px-3' : 'w-[64px] px-2 items-center'}`}
    >
      <div className={`flex flex-col w-full h-full min-h-0 ${sidebarOpen ? 'items-stretch' : 'items-center'}`}>
        <div className={`flex items-center w-full mb-3 shrink-0 transition-all ${sidebarOpen ? 'justify-between px-1' : 'justify-center'}`}>
          {sidebarOpen && <BrandLogo darkMode={darkMode} onClick={() => setActiveSide(0)} />}
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`w-[32px] h-[32px] rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
              darkMode ? 'bg-[#181B26] hover:bg-[#222634] text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        <div className="flex-1 w-full min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-1.5 py-1">
          {sidebarMenuItems.map((item) => {
            const isActive = activeSide === item.tabIndex;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveSide(item.tabIndex)}
                title={item.label}
                className={`transition-all duration-150 cursor-pointer relative group flex items-center shrink-0 ${
                  sidebarOpen ? 'w-full h-[40px] rounded-full px-3 gap-2.5' : 'w-[40px] h-[40px] rounded-full justify-center p-0 mx-auto'
                } ${
                  isActive
                    ? darkMode
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'bg-[#121316] text-white font-bold'
                    : darkMode
                    ? 'bg-[#161822] text-gray-300 hover:bg-[#1E2230] hover:text-white'
                    : 'bg-[#f5f5f5] text-[#333333] hover:bg-[#eaeaea]'
                }`}
              >
                <span className="w-5 h-5 flex items-center justify-center shrink-0 relative">
                  {item.icon}
                  {!sidebarOpen && item.tabIndex === 7 && openTicketsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#161822]" />
                  )}
                </span>
                {sidebarOpen && (
                  <>
                    <span className={`text-[12px] whitespace-nowrap overflow-hidden text-ellipsis flex-1 text-left ${isActive ? 'font-bold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                    {item.tabIndex === 7 && openTicketsCount > 0 && (
                      <span
                        className={`min-w-[18px] h-[17px] px-1.5 rounded-full text-[9.5px] font-bold inline-flex items-center justify-center leading-none shrink-0 ${
                          isActive ? (darkMode ? 'bg-black text-white' : 'bg-white text-black') : 'bg-rose-600 text-white'
                        }`}
                      >
                        {openTicketsCount > 99 ? '99+' : openTicketsCount}
                      </span>
                    )}
                  </>
                )}

                {!sidebarOpen && (
                  <span className="absolute left-[calc(100%+12px)] bg-[#080808] text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl border border-gray-800">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {sidebarOpen && (
          <div
            className={`mt-2 pt-2.5 border-t px-1 flex items-center justify-between text-[10px] shrink-0 ${
              darkMode ? 'border-[#222634] text-gray-500' : 'border-gray-100 text-gray-400'
            }`}
          >
            <span className="font-medium">Command Search</span>
            <kbd
              className={`px-1.5 py-0.5 rounded font-mono text-[9.5px] border ${
                darkMode ? 'bg-[#181B26] border-[#222634] text-gray-400' : 'bg-gray-50 border-gray-200 text-gray-500'
              }`}
            >
              Ctrl+K
            </kbd>
          </div>
        )}
      </div>
    </aside>
  );
}
