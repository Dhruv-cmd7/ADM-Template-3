import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  Check,
  ShieldCheck,
  FolderKanban,
  TrendingUp,
  Trophy,
  Sparkles,
  Users,
  CreditCard,
  Bell,
  BarChart3,
  ArrowRight,
  ArrowUpRight,
  Plus,
  RotateCcw,
  Inbox,
} from 'lucide-react';
import ProgressMetricCard from '../../ui/progress-metric-card';
import AnimatedCounter from '../../ui/AnimatedCounter';
import RevenueTimeline from '../RevenueTimeline';
import {
  REVENUE_BY_TIMEFRAME,
  TRAFFIC_TREND_30D,
  UPGRADE_REVENUE_30D,
  SUBSCRIBERS_TREND_30D,
  MULTI_SERIES_ENGAGEMENT,
  PLAN_DISTRIBUTION,
  TOP_PERFORMING_ITEMS,
  MOCK_REVENUE_PURCHASES,
} from '../../../data/mockData';
import { BRAND_CONFIG } from '../../../config/brand';

export default function OverviewTab({ darkMode, timeframe, setTimeframe, triggerToast, setActiveSide }) {
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
  const [watchPeriod, setWatchPeriod] = useState('month');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const timeframeOptions = Object.keys(REVENUE_BY_TIMEFRAME);
  const currentRevenue = REVENUE_BY_TIMEFRAME[timeframe] || REVENUE_BY_TIMEFRAME['All Time'];

  const seriesPeriods = [
    { label: 'Day', key: 'day', deltaLabel: 'sessions in last 24h' },
    { label: 'Week', key: 'week', deltaLabel: 'sessions in last 7 days' },
    { label: 'Month', key: 'month', deltaLabel: 'sessions in last 30 days' },
    { label: 'Year', key: 'year', deltaLabel: 'sessions in last 12 months' },
  ];

  const activePeriod = seriesPeriods.find((p) => p.key === watchPeriod) || seriesPeriods[2];
  const engagementSeries = MULTI_SERIES_ENGAGEMENT[watchPeriod] || MULTI_SERIES_ENGAGEMENT.month;
  const engagementTotal = (engagementSeries[0]?.data || []).reduce((acc, pt) => acc + pt.value, 0);

  const adminModules = [
    {
      title: 'Projects & Catalog',
      tabIndex: 2,
      value: '24',
      unit: 'Active',
      subtext: '6 featured • 18 standard',
      badge: '4 Categories',
      icon: <FolderKanban size={16} strokeWidth={2.2} />,
      accentColor: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
      badgeColor: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
    },
    {
      title: 'Billing & Revenue',
      tabIndex: 4,
      value: '$118k',
      unit: 'MRR',
      subtext: 'Recurring subscriptions',
      badge: '+22.4% MoM',
      icon: <CreditCard size={16} strokeWidth={2.2} />,
      accentColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      title: 'Users Directory',
      tabIndex: 3,
      value: '4,680',
      unit: 'Accounts',
      subtext: '312 joined this month',
      badge: '94% Verified',
      icon: <Users size={16} strokeWidth={2.2} />,
      accentColor: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
    },
    {
      title: 'Analytics Hub',
      tabIndex: 1,
      value: '99.9%',
      unit: 'Uptime',
      subtext: '3.8% funnel conversion',
      badge: 'Real-time',
      icon: <BarChart3 size={16} strokeWidth={2.2} />,
      accentColor: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
    },
    {
      title: 'Support Tickets',
      tabIndex: 7,
      value: '14',
      unit: 'Open',
      subtext: 'Avg response 18 mins',
      badge: '2 High Priority',
      icon: <Inbox size={16} strokeWidth={2.2} />,
      accentColor: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
    },
    {
      title: 'Team & Roles',
      tabIndex: 5,
      value: '12',
      unit: 'Members',
      subtext: 'Role-based access control',
      badge: '5 Roles',
      icon: <ShieldCheck size={16} strokeWidth={2.2} />,
      accentColor: 'text-teal-500 bg-teal-500/10 border-teal-500/20',
      badgeColor: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300',
    },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      triggerToast('Dashboard metrics refreshed', 'success');
    }, 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-col gap-4 min-w-0"
    >
      {/* 1. TOP 4-COLUMN KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 xl:gap-3.5 min-w-0">
        <div
          className={`rounded-[22px] p-4 sm:p-5 xl:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between min-w-0 border transition-all duration-200 hover:shadow-md relative h-full min-h-[220px] ${
            isTimeDropdownOpen ? 'z-30' : 'z-10'
          } ${darkMode ? 'bg-[#12141C] text-white border-gray-800/80 hover:border-gray-700' : 'bg-white text-gray-900 border-gray-100 hover:border-gray-200'}`}
        >
          <div className="flex items-center justify-between gap-2 min-w-0 mb-2">
            <span className={`text-[13px] sm:text-[13.5px] font-semibold tracking-tight truncate ${darkMode ? 'text-gray-300' : 'text-[#333333]'}`}>
              Gross Revenue
            </span>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
                className={`h-[24px] px-2.5 rounded-full flex items-center gap-1.5 text-[10.5px] font-medium transition-all cursor-pointer whitespace-nowrap border ${
                  darkMode ? 'bg-[#181B26] text-gray-200 hover:bg-[#222736] border-gray-800' : 'bg-gray-100 text-[#333] hover:bg-gray-200/70 border-gray-200/60'
                }`}
              >
                <span>{timeframe}</span>
                <ChevronDown size={11} className={`text-gray-400 transition-transform ${isTimeDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isTimeDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsTimeDropdownOpen(false)} />
                  <div
                    className={`absolute right-0 top-full mt-1.5 w-[160px] rounded-2xl shadow-2xl border p-1.5 z-50 ${
                      darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
                    }`}
                  >
                    <div className="px-2 py-1 text-[9px] uppercase tracking-wider font-bold text-gray-400 border-b border-gray-500/10 mb-1">
                      Select Timeline
                    </div>
                    <div className="space-y-0.5">
                      {timeframeOptions.map((opt) => {
                        const isSelected = timeframe === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setTimeframe(opt);
                              setIsTimeDropdownOpen(false);
                              triggerToast(`Revenue filtered by: ${opt}`, 'info');
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-xl text-[11px] font-medium flex items-center justify-between cursor-pointer text-left ${
                              isSelected
                                ? darkMode
                                  ? 'bg-white/10 text-white font-semibold'
                                  : 'bg-[#080808] text-white font-semibold'
                                : darkMode
                                ? 'text-gray-300 hover:bg-[#222736]'
                                : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            <span>{opt}</span>
                            {isSelected && <Check size={12} strokeWidth={2.5} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center text-center my-auto py-2">
            <div className="flex items-baseline justify-center gap-2 min-w-0">
              <span className={`text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] leading-none truncate ${darkMode ? 'text-white' : 'text-[#0a0a0a]'}`}>
                <AnimatedCounter value={currentRevenue.revenue} id={`rev-${timeframe}`} />
              </span>
              <span className="text-[11.5px] font-medium text-gray-400 uppercase tracking-wider">{BRAND_CONFIG.currencyCode}</span>
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
              <div className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${darkMode ? 'bg-[#181B26] text-gray-300' : 'bg-[#f4f6f5] text-[#444444]'}`}>
                <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center bg-[#86EFAC] text-[#166534]">
                  <TrendingUp size={9} strokeWidth={2.5} />
                </div>
                <span className="font-semibold text-[#166534] dark:text-[#86EFAC]">{currentRevenue.trend}</span>
              </div>
              <span className="h-[20px] px-2 rounded-full bg-[#FED7AA]/90 text-[#9A3412] dark:bg-orange-950/60 dark:text-orange-300 text-[9.5px] font-semibold inline-flex items-center">
                {currentRevenue.badge}
              </span>
            </div>
          </div>

          <div className={`mt-auto pt-2.5 border-t flex items-center justify-between text-[11px] ${darkMode ? 'border-gray-800/80 text-gray-400' : 'border-gray-100 text-gray-500'}`}>
            <span className="font-medium text-[#166534] dark:text-[#86EFAC]">{currentRevenue.trendSub}</span>
            <span className="font-mono text-[10.5px]">Settled invoices</span>
          </div>
        </div>

        <ProgressMetricCard
          title="Platform Traffic"
          total="1.12M"
          unit="visits"
          delta="+86.9k"
          deltaLabel="last 30 days"
          percent="+19.4%"
          trend="up"
          accent="violet"
          size="sm"
          data={TRAFFIC_TREND_30D}
          darkMode={darkMode}
          showViewToggle={false}
          className="h-full"
        />

        <ProgressMetricCard
          title="Plan Upgrades"
          total="$58,940"
          unit="USD"
          delta="+$5,190"
          deltaLabel="this week"
          percent="+24.8%"
          trend="up"
          accent="amber"
          size="sm"
          data={UPGRADE_REVENUE_30D}
          darkMode={darkMode}
          showViewToggle={false}
          className="h-full"
        />

        <ProgressMetricCard
          title="Active Customers"
          total="4,680"
          unit="accounts"
          delta="+312"
          deltaLabel="new this month"
          percent="+12.6%"
          trend="up"
          accent="emerald"
          size="sm"
          data={SUBSCRIBERS_TREND_30D}
          darkMode={darkMode}
          showViewToggle={false}
          className="h-full"
        />
      </div>

      {/* 2. DUAL CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 xl:gap-3.5 min-w-0">
        <ProgressMetricCard
          title="Sessions & API Activity"
          total={engagementTotal.toLocaleString(BRAND_CONFIG.locale)}
          unit="events"
          delta="+18.4%"
          deltaLabel={activePeriod.deltaLabel}
          percent="+18.4%"
          trend="up"
          accent="violet"
          size="md"
          series={engagementSeries}
          periodOptions={seriesPeriods}
          period={activePeriod.label}
          onPeriodChange={(opt) => opt?.key && setWatchPeriod(opt.key)}
          darkMode={darkMode}
          className="h-full"
        />

        <RevenueTimeline
          title="Revenue Growth Timeline"
          purchases={MOCK_REVENUE_PURCHASES}
          darkMode={darkMode}
          className="h-full min-h-[350px]"
        />
      </div>

      {/* 3. MODULE COMMAND HUB */}
      <div
        className={`rounded-[22px] p-4 sm:p-5 border transition-all duration-200 shadow-[0_2px_12px_rgba(0,0,0,0.02)] ${
          darkMode ? 'bg-[#12141C] border-gray-800/80 text-white' : 'bg-white border-gray-100 text-gray-900'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-gray-100 dark:border-gray-800/80">
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-[15px] sm:text-[16px] font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0d0d0d]'}`}>
                Workspace Overview
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Systems Nominal
              </span>
            </div>
            <p className={`text-[12px] mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Quick navigation across workspace modules, billing, customers, and team governance.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              className={`h-[34px] px-3 rounded-full flex items-center gap-1.5 text-[11.5px] font-semibold cursor-pointer active:scale-95 transition-all border ${
                darkMode ? 'bg-[#181B26] text-gray-200 border-gray-800 hover:bg-[#222736]' : 'bg-gray-100 text-[#222] border-gray-200/60 hover:bg-gray-200/60'
              }`}
            >
              <RotateCcw size={12} className={isRefreshing ? 'animate-spin text-emerald-500' : ''} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Data'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSide(2)}
              className={`h-[34px] px-3.5 rounded-full flex items-center gap-1.5 text-[11.5px] font-semibold cursor-pointer active:scale-95 transition-all shadow-sm ${
                darkMode ? 'bg-white text-black hover:bg-gray-100 font-bold' : 'bg-black text-white hover:bg-neutral-800'
              }`}
            >
              <Plus size={13} strokeWidth={2.5} />
              <span>New Project</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSide(6)}
              className={`h-[34px] px-3 rounded-full flex items-center gap-1.5 text-[11.5px] font-semibold cursor-pointer active:scale-95 transition-all border ${
                darkMode ? 'bg-[#181B26] text-gray-200 border-gray-800 hover:bg-[#222736]' : 'bg-gray-100 text-[#222] border-gray-200/60 hover:bg-gray-200/60'
              }`}
            >
              <Bell size={12} strokeWidth={2.2} />
              <span>Broadcast</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {adminModules.map((mod) => (
            <div
              key={mod.title}
              onClick={() => setActiveSide(mod.tabIndex)}
              className={`group p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 ${
                darkMode ? 'bg-[#161822]/70 border-gray-800/80 hover:bg-[#181B26] hover:border-gray-700' : 'bg-gray-50/70 border-gray-100 hover:bg-white hover:border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105 ${mod.accentColor}`}>
                  {mod.icon}
                </div>
                <ArrowUpRight size={13} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400" />
              </div>

              <div>
                <span className={`text-[10.5px] font-medium block truncate tracking-wide uppercase ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {mod.title}
                </span>
                <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span className={`text-[22px] sm:text-[24px] font-black tracking-[-0.03em] leading-none tabular-nums ${darkMode ? 'text-white' : 'text-[#0d0d0d]'}`}>
                    {mod.value}
                  </span>
                  <span className={`text-[11px] font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{mod.unit}</span>
                </div>
                <span className={`text-[10.5px] block truncate mt-1.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{mod.subtext}</span>
              </div>

              <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-800/60">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md inline-block leading-none truncate max-w-full ${mod.badgeColor}`}>
                  {mod.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. 2-COLUMN OPERATIONAL SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 xl:gap-3.5 min-w-0">
        <div
          className={`rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between min-w-0 border ${
            darkMode ? 'bg-[#12141C] text-white border-gray-800/80' : 'bg-white text-gray-900 border-gray-200/80 shadow-sm'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-[12.5px] font-semibold truncate ${darkMode ? 'text-gray-300' : 'text-[#333333]'}`}>
                  Subscription Plan Mix
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                  4,680 Active
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                <ShieldCheck size={15} />
              </div>
            </div>

            <div className="w-full h-2.5 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800/70 flex mb-3.5">
              {PLAN_DISTRIBUTION.map((tier, idx) => (
                <div
                  key={tier.name}
                  className={`h-full bg-gradient-to-r ${tier.color} ${idx === 0 ? 'rounded-l-full' : ''} ${
                    idx === PLAN_DISTRIBUTION.length - 1 ? 'rounded-r-full' : ''
                  }`}
                  style={{ width: `${tier.percentage}%` }}
                />
              ))}
            </div>

            <div className="space-y-2 text-[12px]">
              {PLAN_DISTRIBUTION.map((tier) => (
                <div
                  key={tier.name}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl ${
                    darkMode ? 'bg-[#161822]/60 hover:bg-[#181B26]' : 'bg-gray-50/80 hover:bg-gray-100/80'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${tier.dotColor}`} />
                    <span className="font-medium">{tier.name}</span>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${tier.badgeColor}`}>{tier.percentage}%</span>
                  </div>
                  <span className="font-semibold">
                    {tier.count} <span className="text-[11px] font-normal text-gray-400">accounts</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveSide(4)}
            className={`mt-3 w-full py-2 px-3 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
              darkMode ? 'bg-[#181B26] text-gray-300 border-gray-800 hover:bg-[#222736] hover:text-white' : 'bg-gray-50 text-gray-700 border-gray-200/60 hover:bg-gray-100'
            }`}
          >
            <span>Open Billing & Plans</span>
            <ArrowRight size={12} />
          </button>
        </div>

        <div
          className={`rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between min-w-0 border ${
            darkMode ? 'bg-[#12141C] text-white border-gray-800/80' : 'bg-white text-gray-900 border-gray-200/80 shadow-sm'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-[12.5px] font-semibold truncate ${darkMode ? 'text-gray-300' : 'text-[#333333]'}`}>
                  Top Performing Modules
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                  Live Rankings
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center shrink-0">
                <Trophy size={14} />
              </div>
            </div>

            {TOP_PERFORMING_ITEMS[0] && (
              <div className={`p-3 rounded-2xl border mb-2.5 ${darkMode ? 'bg-[#161822]/80 border-gray-800/80' : 'bg-gray-50 border-gray-200/80 shadow-sm'}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] font-black flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span className="text-[13.5px] font-bold truncate">{TOP_PERFORMING_ITEMS[0].title}</span>
                  </div>
                  <span className={`h-[20px] px-2 rounded-full text-[10px] font-semibold inline-flex items-center ${TOP_PERFORMING_ITEMS[0].badgeClass}`}>
                    {TOP_PERFORMING_ITEMS[0].badge}
                  </span>
                </div>
                <div className="flex items-center justify-between pl-7 text-[11.5px]">
                  <span className="text-gray-400">
                    {TOP_PERFORMING_ITEMS[0].category} • {TOP_PERFORMING_ITEMS[0].units} Nodes
                  </span>
                  <div className="flex items-center gap-1 font-bold">
                    <Sparkles size={11} />
                    <span>{TOP_PERFORMING_ITEMS[0].metricFormatted}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1 text-[11.5px]">
              {TOP_PERFORMING_ITEMS.slice(1).map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl ${darkMode ? 'hover:bg-[#181B26]' : 'hover:bg-gray-50/80'}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                      {idx + 2}
                    </span>
                    <span className="font-medium truncate">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-semibold">{item.metricFormatted}</span>
                    <span className={`h-[18px] px-1.5 rounded-full text-[9px] font-semibold inline-flex items-center ${item.badgeClass}`}>
                      {item.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveSide(2)}
            className={`mt-3 w-full py-2 px-3 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
              darkMode ? 'bg-[#181B26] text-gray-300 border-gray-800 hover:bg-[#222736] hover:text-white' : 'bg-gray-50 text-gray-700 border-gray-200/60 hover:bg-gray-100'
            }`}
          >
            <span>Explore Full Catalog</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
