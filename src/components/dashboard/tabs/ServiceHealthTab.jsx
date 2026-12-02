import React, { useState } from 'react';
import {
  Activity,
  Server,
  Database,
  Cloud,
  Mail,
  Bell,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  SlidersHorizontal,
  Info,
  X,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import TopMetricCard from '../../ui/TopMetricCard';
import { Badge, StatusBadge } from '../../ui/Badge';
import { SegmentedControl, ToggleSwitch } from '../../ui/FormControls';
import { MetricChart } from '../../ui/metric-chart';

const INITIAL_SERVICES = [
  {
    id: 'svc-api',
    name: 'Core REST & GraphQL API',
    category: 'core',
    categoryLabel: 'Core Infrastructure',
    status: 'Operational',
    latency: '38 ms',
    uptime: '99.99%',
    region: 'us-east-1',
    endpoint: 'https://api.nexuspanel.io/v2/health',
    summary: 'HTTP gateway and GraphQL resolvers are operating with low tail latency.',
    meta: { P95: '38 ms', Throughput: '14.2k rpm', Errors: '0.01%' },
    icon: Server,
    bars: [99, 100, 100, 99, 100, 100, 100, 100, 99, 100, 100, 100],
    latencyHistory: [36, 41, 39, 35, 38, 42, 37, 39, 36, 38, 40, 38],
  },
  {
    id: 'svc-db',
    name: 'Primary Database Cluster',
    category: 'core',
    categoryLabel: 'Core Infrastructure',
    status: 'Operational',
    latency: '14 ms',
    uptime: '99.98%',
    region: 'Multi-AZ',
    endpoint: 'postgres-primary.internal:5432',
    summary: 'Primary read/write pool and synchronous replica nodes are healthy.',
    meta: { Pool: '412 / 1000', Replication: '4 ms', IOPS: 'Normal' },
    icon: Database,
    bars: [100, 100, 99, 100, 100, 100, 100, 99, 100, 100, 100, 100],
    latencyHistory: [12, 15, 14, 13, 16, 14, 15, 13, 14, 15, 13, 14],
  },
  {
    id: 'svc-auth',
    name: 'Identity & SSO Gateway',
    category: 'core',
    categoryLabel: 'Security & Auth',
    status: 'Operational',
    latency: '24 ms',
    uptime: '100%',
    region: 'Global Edge',
    endpoint: 'https://auth.nexuspanel.io/.well-known/jwks.json',
    summary: 'JWT signing, SAML assertions, and session rotation probes passed.',
    meta: { Providers: 'SAML / OIDC', CacheHit: '98.4%', Revocations: '0' },
    icon: ShieldCheck,
    bars: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100],
    latencyHistory: [22, 24, 25, 23, 24, 22, 26, 23, 24, 25, 23, 24],
  },
  {
    id: 'svc-cdn',
    name: 'Object Storage & CDN',
    category: 'infra',
    categoryLabel: 'CDN & Storage',
    status: 'Operational',
    latency: '19 ms',
    uptime: '99.97%',
    region: '42 Edge PoPs',
    endpoint: 'https://cdn.nexuspanel.io/probe.json',
    summary: 'Asset edge distribution and signed upload endpoints are responding normally.',
    meta: { CacheRatio: '96.2%', Bandwidth: '410 Mbps', TLS: 'Valid' },
    icon: Cloud,
    bars: [100, 99, 100, 100, 98, 100, 100, 100, 100, 99, 100, 100],
    latencyHistory: [18, 20, 19, 21, 18, 19, 22, 19, 18, 20, 19, 19],
  },
  {
    id: 'svc-mail',
    name: 'Transactional Email Relay',
    category: 'comms',
    categoryLabel: 'Messaging',
    status: 'Degraded',
    latency: '215 ms',
    uptime: '99.41%',
    region: 'eu-west-1',
    endpoint: 'smtp-eu.nexuspanel.io:587',
    summary: 'Elevated SMTP handshake latency observed on EU secondary relay queue.',
    meta: { Queue: '48 pending', Retries: '3', Region: 'eu-west-1' },
    icon: Mail,
    bars: [100, 100, 99, 97, 94, 96, 100, 99, 98, 95, 97, 99],
    latencyHistory: [95, 110, 132, 180, 245, 220, 190, 205, 230, 240, 218, 215],
  },
  {
    id: 'svc-push',
    name: 'Webhook & Push Dispatcher',
    category: 'comms',
    categoryLabel: 'Messaging',
    status: 'Operational',
    latency: '52 ms',
    uptime: '99.95%',
    region: 'us-west-2',
    endpoint: 'https://hooks.nexuspanel.io/ping',
    summary: 'Outbound webhook workers and event delivery queues are draining cleanly.',
    meta: { Workers: '16 active', Backlog: '0', Success: '99.9%' },
    icon: Bell,
    bars: [100, 100, 99, 100, 100, 99, 100, 100, 100, 100, 99, 100],
    latencyHistory: [48, 55, 51, 49, 54, 52, 50, 56, 53, 51, 52, 52],
  },
];

const INCIDENT_HISTORY = [
  {
    id: 'INC-204',
    service: 'Transactional Email Relay',
    summary: 'Elevated SMTP relay handshake latency in eu-west-1',
    duration: '14 mins',
    status: 'review',
    timestamp: 'Today, 11:20 AM',
  },
  {
    id: 'INC-203',
    service: 'Object Storage & CDN',
    summary: 'Brief edge cache purge delay across Frankfurt PoP',
    duration: '6 mins',
    status: 'resolved',
    timestamp: 'Yesterday, 04:12 PM',
  },
  {
    id: 'INC-202',
    service: 'Primary Database Cluster',
    summary: 'Automated minor version patch failover completed',
    duration: '2 mins',
    status: 'resolved',
    timestamp: '3 days ago',
  },
];

export default function ServiceHealthTab({ darkMode, triggerToast }) {
  const [category, setCategory] = useState('all');
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState('Just now');
  const [selectedService, setSelectedService] = useState(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [alertSettings, setAlertSettings] = useState({
    emailAlerts: true,
    webhookAlerts: true,
    autoRetry: true,
    latencyThreshold: 250,
    probeInterval: 30,
  });

  const filtered = INITIAL_SERVICES.filter((s) => category === 'all' || s.category === category);
  const operationalCount = INITIAL_SERVICES.filter((s) => s.status === 'Operational').length;
  const degradedCount = INITIAL_SERVICES.filter((s) => s.status === 'Degraded').length;

  const handleRunDiagnostics = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      triggerToast('Health probes completed across 6 services', 'success');
    }, 650);
  };

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      {/* 1. TOP KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard title="Overall System Status" badge={<Badge color="emerald" dot pulse>Healthy</Badge>} value="99.89%" trend="30-day SLA" subtext="6 monitored nodes" icon={<Activity size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Operational Nodes" badge={<Badge color="emerald">Online</Badge>} value={`${operationalCount} / ${INITIAL_SERVICES.length}`} trend="Nominal" subtext="Zero outages" icon={<CheckCircle2 size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Degraded Signals" badge={<Badge color="orange">Watch</Badge>} value={degradedCount} trend="Elevated latency" subtext="Email relay EU" accent="amber" icon={<AlertTriangle size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Last Synthetic Probe" badge={<Badge color="sky">Auto</Badge>} value={lastChecked} trend={`${alertSettings.probeInterval}s interval`} subtext="Global edge check" accent="sky" icon={<Clock size={9} />} darkMode={darkMode} />
      </div>

      {/* 2. TOOLBAR */}
      <div className={`rounded-[18px] p-3.5 border flex flex-wrap items-center justify-between gap-3 ${darkMode ? 'bg-[#12141C] border-[#222634]' : 'bg-white border-gray-200/80 shadow-sm'}`}>
        <SegmentedControl
          value={category}
          onChange={setCategory}
          darkMode={darkMode}
          options={[
            { id: 'all', label: 'All Services', count: INITIAL_SERVICES.length },
            { id: 'core', label: 'Core Infra', count: INITIAL_SERVICES.filter((s) => s.category === 'core').length },
            { id: 'infra', label: 'CDN & Storage', count: INITIAL_SERVICES.filter((s) => s.category === 'infra').length },
            { id: 'comms', label: 'Messaging', count: INITIAL_SERVICES.filter((s) => s.category === 'comms').length },
          ]}
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsConfigOpen(true)}
            className={`h-[34px] px-3.5 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
              darkMode ? 'bg-[#181B26] border-gray-800 text-gray-200 hover:bg-[#222634]' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <SlidersHorizontal size={13} />
            <span>Alert Settings</span>
          </button>

          <button
            type="button"
            onClick={handleRunDiagnostics}
            disabled={checking}
            className={`h-[34px] px-4 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
              darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            <RefreshCw size={12.5} className={checking ? 'animate-spin' : ''} />
            <span>{checking ? 'Probing...' : 'Run Health Check'}</span>
          </button>
        </div>
      </div>

      {/* 3. SERVICE CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((svc) => {
          const Icon = svc.icon;
          const isDegraded = svc.status === 'Degraded';
          return (
            <div
              key={svc.id}
              onClick={() => setSelectedService(svc)}
              className={`group rounded-[22px] p-5 border flex flex-col justify-between gap-4 transition-all duration-200 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 ${
                darkMode
                  ? 'bg-[#12141C] border-[#222634] hover:border-gray-700'
                  : 'bg-white border-gray-200/80 hover:border-gray-300 shadow-[0_2px_10px_rgba(0,0,0,0.02)]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                        isDegraded
                          ? 'bg-orange-500/10 border-orange-500/25 text-orange-500'
                          : darkMode
                          ? 'bg-[#181B26] border-gray-800 text-gray-200'
                          : 'bg-gray-50 border-gray-200/80 text-gray-800'
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[14px] font-bold truncate">{svc.name}</h3>
                        <ArrowUpRight size={13} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 shrink-0" />
                      </div>
                      <p className="text-[11px] text-gray-400 truncate">
                        {svc.categoryLabel} &middot; {svc.region}
                      </p>
                    </div>
                  </div>
                  <Badge color={isDegraded ? 'orange' : 'emerald'} dot pulse={isDegraded}>
                    {svc.status}
                  </Badge>
                </div>

                <p className={`mt-3 text-[12px] leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {svc.summary}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {Object.entries(svc.meta).map(([k, v]) => (
                    <span
                      key={k}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-medium border ${
                        darkMode ? 'bg-[#161822] border-gray-800 text-gray-300' : 'bg-gray-50 border-gray-200/70 text-gray-700'
                      }`}
                    >
                      <span className="text-gray-400 mr-1">{k}:</span>
                      <strong className="font-semibold">{v}</strong>
                    </span>
                  ))}
                </div>

                {/* Precision Uptime Bar Ticks */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10.5px] text-gray-400 mb-1.5">
                    <span>Last 12 probe windows</span>
                    <span className="font-semibold text-emerald-500">{svc.uptime} uptime</span>
                  </div>
                  <div className="flex items-center gap-1.5 h-5" aria-label="Recent uptime ticks">
                    {svc.bars.map((val, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 h-full rounded-full transition-transform hover:scale-y-110 ${
                          val >= 99 ? 'bg-emerald-500/85' : val >= 96 ? 'bg-amber-400' : 'bg-rose-500'
                        }`}
                        title={`Window ${idx + 1}: ${val}%`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className={`pt-3 border-t flex items-center justify-between text-[11.5px] ${darkMode ? 'border-gray-800/80 text-gray-400' : 'border-gray-100 text-gray-500'}`}>
                <span>
                  Latency: <strong className={darkMode ? 'text-white' : 'text-gray-900'}>{svc.latency}</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold group-hover:text-foreground">
                  <span>Inspect Telemetry</span>
                  <Info size={11} />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. RECENT INCIDENT & PROBE HISTORY */}
      <div className={`rounded-[20px] border overflow-hidden ${darkMode ? 'bg-[#12141C] border-[#222634]' : 'bg-white border-gray-200/80 shadow-sm'}`}>
        <div className={`px-5 py-3.5 border-b flex items-center justify-between ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
          <div className="flex items-center gap-2">
            <h3 className="text-[14px] font-bold">Recent Incident & Maintenance Log</h3>
            <Badge color="slate">{INCIDENT_HISTORY.length} Events</Badge>
          </div>
          <span className="text-[11px] text-gray-400">Last 7 days</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11.5px]">
            <thead>
              <tr className={`text-[10px] uppercase tracking-wider font-bold border-b ${darkMode ? 'bg-[#161822] border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                <th className="py-2.5 px-5">Incident ID</th>
                <th className="py-2.5 px-4">Service</th>
                <th className="py-2.5 px-4">Summary</th>
                <th className="py-2.5 px-4">Duration</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
              {INCIDENT_HISTORY.map((inc) => (
                <tr key={inc.id} className={`h-[44px] ${darkMode ? 'hover:bg-[#181B26]' : 'hover:bg-gray-50/80'}`}>
                  <td className="py-2 px-5 font-mono font-bold text-[11px]">{inc.id}</td>
                  <td className="py-2 px-4 font-semibold">{inc.service}</td>
                  <td className="py-2 px-4 text-gray-500 dark:text-gray-400">{inc.summary}</td>
                  <td className="py-2 px-4 font-medium">{inc.duration}</td>
                  <td className="py-2 px-4"><StatusBadge status={inc.status} /></td>
                  <td className="py-2 px-5 text-right text-gray-400">{inc.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Service Detail Slide-Over Drawer */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedService(null)} />
          <div className={`relative z-10 w-full max-w-[460px] h-full border-l shadow-2xl flex flex-col ${darkMode ? 'bg-[#12141C] border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
            <div className={`px-5 py-4 border-b flex items-center justify-between ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
              <div className="min-w-0">
                <h3 className="text-[15px] font-bold truncate">{selectedService.name}</h3>
                <p className="text-[11px] text-gray-400 font-mono truncate">{selectedService.endpoint}</p>
              </div>
              <button type="button" onClick={() => setSelectedService(null)} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#181B26] flex items-center justify-center cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Badge color={selectedService.status === 'Degraded' ? 'orange' : 'emerald'} dot pulse={selectedService.status === 'Degraded'}>
                  {selectedService.status}
                </Badge>
                <Badge color="sky">{selectedService.region}</Badge>
                <Badge color="slate">{selectedService.uptime} SLA</Badge>
              </div>

              <p className={`text-[12.5px] leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedService.summary}</p>

              {/* Latency Trend Chart */}
              <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/80'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11.5px] font-bold">Latency Telemetry (ms)</span>
                  <span className="text-[11px] font-mono text-emerald-500 font-bold">{selectedService.latency} current</span>
                </div>
                <div className="h-[140px]">
                  <MetricChart
                    series={[
                      {
                        name: 'Latency',
                        color: selectedService.status === 'Degraded' ? '#f59e0b' : '#10b981',
                        data: selectedService.latencyHistory.map((v, i) => ({ date: `T-${12 - i}m`, value: v })),
                      },
                    ]}
                    showAxes={true}
                    valueFormatter={(v) => `${v} ms`}
                  />
                </div>
              </div>

              <div className={`p-4 rounded-2xl border space-y-2.5 text-[12px] ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/80'}`}>
                {Object.entries(selectedService.meta).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-gray-400">{k}</span>
                    <span className="font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`px-5 py-4 border-t flex items-center gap-2 ${darkMode ? 'border-gray-800 bg-[#10121A]' : 'border-gray-100 bg-gray-50'}`}>
              <button
                type="button"
                onClick={() => triggerToast(`Pinged ${selectedService.name}: ${selectedService.latency}`, 'success')}
                className={`flex-1 h-[38px] rounded-full text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}
              >
                <Zap size={13} />
                <span>Ping Endpoint Now</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-5 h-[38px] rounded-full text-[12px] font-semibold border border-gray-200 dark:border-gray-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Settings Modal */}
      {isConfigOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setIsConfigOpen(false)} />
          <div className={`relative z-10 w-full max-w-[420px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Health Probe & Alert Settings</h3>
              <button type="button" onClick={() => setIsConfigOpen(false)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-4 text-[12px]">
              <ToggleSwitch
                checked={alertSettings.emailAlerts}
                onChange={(v) => setAlertSettings({ ...alertSettings, emailAlerts: v })}
                label="Email Escalation Alerts"
                description="Send instant notification when any node degrades"
                darkMode={darkMode}
              />
              <ToggleSwitch
                checked={alertSettings.webhookAlerts}
                onChange={(v) => setAlertSettings({ ...alertSettings, webhookAlerts: v })}
                label="Pager & Webhook Dispatch"
                description="Trigger configured incident webhook endpoints"
                darkMode={darkMode}
              />
              <ToggleSwitch
                checked={alertSettings.autoRetry}
                onChange={(v) => setAlertSettings({ ...alertSettings, autoRetry: v })}
                label="Double-Check Before Alerting"
                description="Verify 2 consecutive failed probes to avoid noise"
                darkMode={darkMode}
              />
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-semibold text-gray-400 mb-1">Latency Threshold (ms)</label>
                  <input
                    type="number"
                    value={alertSettings.latencyThreshold}
                    onChange={(e) => setAlertSettings({ ...alertSettings, latencyThreshold: Number(e.target.value) })}
                    className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-400 mb-1">Probe Interval (sec)</label>
                  <input
                    type="number"
                    value={alertSettings.probeInterval}
                    onChange={(e) => setAlertSettings({ ...alertSettings, probeInterval: Number(e.target.value) })}
                    className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsConfigOpen(false)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsConfigOpen(false);
                  triggerToast('Saved health alert thresholds', 'success');
                }}
                className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
