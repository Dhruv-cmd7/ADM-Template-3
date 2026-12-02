import React, { useState } from 'react';
import { Eye, TrendingUp, Percent, Activity, Zap } from 'lucide-react';
import TopMetricCard from '../../ui/TopMetricCard';
import ProgressMetricCard from '../../ui/progress-metric-card';
import { Badge } from '../../ui/Badge';
import { MULTI_SERIES_ENGAGEMENT, CONVERSION_FUNNEL_DATA } from '../../../data/mockData';

export default function AnalyticsTab({ darkMode, triggerToast }) {
  const [timeframe, setTimeframe] = useState('30D');
  const periods = ['7D', '30D', '90D', '1Y'];

  const seriesKey = timeframe === '7D' ? 'week' : timeframe === '1Y' ? 'year' : 'month';
  const activeSeries = MULTI_SERIES_ENGAGEMENT[seriesKey];

  const channels = [
    { name: 'Organic Search', share: 42, users: '19,650', growth: '+14.2%', color: 'bg-emerald-500' },
    { name: 'Direct & Bookmarks', share: 28, users: '13,100', growth: '+9.8%', color: 'bg-sky-500' },
    { name: 'Partner Referrals', share: 18, users: '8,420', growth: '+24.1%', color: 'bg-violet-500' },
    { name: 'Social & Community', share: 12, users: '5,610', growth: '+6.5%', color: 'bg-amber-500' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold tracking-tight">Performance & Funnel Analytics</h2>
          <p className={`text-[12px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Sample multi-series telemetry, conversion funnel, and acquisition breakdown.
          </p>
        </div>

        <div className={`inline-flex items-center p-1 rounded-full border ${darkMode ? 'bg-[#12141C] border-gray-800' : 'bg-white border-gray-200'}`}>
          {periods.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setTimeframe(p);
                triggerToast?.(`Analytics window: ${p}`, 'info');
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                timeframe === p
                  ? darkMode
                    ? 'bg-white text-black'
                    : 'bg-black text-white'
                  : 'text-gray-400 hover:text-gray-700 dark:hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard
          title="Page Views"
          badge={<Badge color="sky" variant="soft" size="xs">{timeframe}</Badge>}
          value="1.12M"
          trend="+19.4%"
          subtext="vs prior period"
          accent="sky"
          icon={<Eye size={9} strokeWidth={2.6} />}
          darkMode={darkMode}
        />
        <TopMetricCard
          title="Conversion Rate"
          badge={<Badge color="emerald" variant="soft" size="xs" dot pulse>Optimal</Badge>}
          value="3.82%"
          trend="+0.64%"
          subtext="Signup to paid"
          accent="emerald"
          icon={<Percent size={9} strokeWidth={2.6} />}
          darkMode={darkMode}
        />
        <TopMetricCard
          title="Avg Session Time"
          badge={<Badge color="purple" variant="soft" size="xs">Engagement</Badge>}
          value="8m 42s"
          trend="+1m 12s"
          subtext="Per active seat"
          accent="purple"
          icon={<Activity size={9} strokeWidth={2.6} />}
          darkMode={darkMode}
        />
        <TopMetricCard
          title="API Latency (p95)"
          badge={<Badge color="amber" variant="soft" size="xs">Edge</Badge>}
          value="42 ms"
          trend="-11 ms"
          subtext="Global average"
          accent="amber"
          icon={<Zap size={9} strokeWidth={2.6} />}
          darkMode={darkMode}
        />
      </div>

      <ProgressMetricCard
        title="Traffic vs API Throughput"
        total="1,124,800"
        unit="events"
        delta="+18.4%"
        deltaLabel={`across ${timeframe}`}
        percent="+18.4%"
        trend="up"
        accent="violet"
        size="md"
        series={activeSeries}
        darkMode={darkMode}
        showViewToggle={true}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className={`rounded-[22px] p-5 border ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/80 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[14px] font-bold">Conversion Funnel</h3>
            <Badge color="emerald" variant="soft">3.8% Overall</Badge>
          </div>
          <div className="space-y-3">
            {CONVERSION_FUNNEL_DATA.map((step) => (
              <div key={step.stage} className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium">{step.stage}</span>
                  <span className="font-semibold tabular-nums">
                    {step.count.toLocaleString()} <span className="text-gray-400 text-[11px]">({step.percent}%)</span>
                  </span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <div className={`h-full rounded-full ${step.color}`} style={{ width: `${step.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`rounded-[22px] p-5 border ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/80 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[14px] font-bold">Acquisition Channels</h3>
            <Badge color="purple" variant="soft">4 Sources</Badge>
          </div>
          <div className="space-y-3">
            {channels.map((ch) => (
              <div
                key={ch.name}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                  darkMode ? 'bg-[#161822]/70 border-gray-800/80' : 'bg-gray-50 border-gray-200/80 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${ch.color}`} />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold truncate">{ch.name}</p>
                    <p className="text-[11px] text-gray-400">{ch.users} visitors</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                    <TrendingUp size={11} />
                    {ch.growth}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${darkMode ? 'bg-[#181B26]' : 'bg-white border border-gray-200'}`}>
                    {ch.share}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
